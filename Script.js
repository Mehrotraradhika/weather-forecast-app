const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const errorMessage = document.getElementById("errorMessage");

// Open-Meteo API URLs (no API key needed)
const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API = "https://api.open-meteo.com/v1/forecast";

// Weather descriptions and icons
function getWeatherInfo(code) {
    const conditions = {
        0: ["Clear Sky", "☀️"],
        1: ["Mainly Clear", "🌤️"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Cloudy", "☁️"],
        45: ["Foggy", "🌫️"],
        48: ["Foggy", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Drizzle", "🌦️"],
        55: ["Heavy Drizzle", "🌧️"],
        56: ["Freezing Drizzle", "🌧️"],
        57: ["Freezing Drizzle", "🌧️"],
        61: ["Light Rain", "🌦️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        66: ["Freezing Rain", "🌧️"],
        67: ["Freezing Rain", "🌧️"],
        71: ["Light Snow", "🌨️"],
        73: ["Snow", "❄️"],
        75: ["Heavy Snow", "❄️"],
        77: ["Snow Grains", "🌨️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Rain Showers", "🌧️"],
        82: ["Heavy Showers", "⛈️"],
        85: ["Snow Showers", "🌨️"],
        86: ["Heavy Snow Showers", "❄️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm", "⛈️"],
        99: ["Heavy Thunderstorm", "⛈️"]
    };

    return conditions[code] || ["Unknown", "🌡️"];
}


// Find a city, state or country using Geocoding API
// Accepts "Mumbai", "Kerala", "Japan" or "Hyderabad, India"
async function getLocation(input) {
    const [namePart, ...rest] = input.split(",");
    const searchName = namePart.trim().toLowerCase();
    const qualifier = rest.join(",").trim().toLowerCase();

    const url = `${GEO_API}?name=${encodeURIComponent(namePart.trim())}&count=100&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find location.");
    }

    const data = await response.json();
    let results = data.results || [];

    // Narrow results if the user typed "City, State" or "City, Country"
    if (qualifier) {
        results = results.filter(item =>
            (item.country && item.country.toLowerCase() === qualifier) ||
            (item.admin1 && item.admin1.toLowerCase() === qualifier) ||
            (item.country_code && item.country_code.toLowerCase() === qualifier)
        );
    }

    if (results.length === 0) {
        throw new Error("Location not found. Try another name.");
    }

    const exactMatch = item => item.name.toLowerCase() === searchName;

    // 1. Country (feature codes starting with PCL)
    const country = results.find(item =>
        exactMatch(item) &&
        item.feature_code &&
        item.feature_code.startsWith("PCL")
    );

    if (country) {
        return country;
    }

    // 2. State or region
    const state =
        results.find(item => exactMatch(item) && item.feature_code === "ADM1") ||
        results.find(item => item.admin1 && item.admin1.toLowerCase() === searchName);

    if (state) {
        return { ...state, name: state.admin1 || state.name };
    }

    // 3. City (results are sorted by population, so the first match is usually right)
    return results.find(exactMatch) || results[0];
}


// Get weather information using Weather API
async function getWeather(latitude, longitude) {
    const url = `${WEATHER_API}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to get weather data.");
    }

    return await response.json();
}


// Build a display name like "Mumbai, India" or just "Japan"
function getPlaceName(location) {
    if (location.country && location.country !== location.name) {
        return location.name + ", " + location.country;
    }

    return location.name;
}


// Display current weather
function displayWeather(data, location) {
    const current = data.current;
    const weather = getWeatherInfo(current.weather_code);
    const icon = document.getElementById("weatherIcon");

    document.getElementById("cityName").textContent = getPlaceName(location);

    document.getElementById("date").textContent =
        new Date(current.time).toLocaleString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m) + "°C";

    icon.textContent = weather[1];
    icon.setAttribute("aria-label", weather[0]);

    document.getElementById("description").textContent = weather[0];

    document.getElementById("humidity").textContent =
        current.relative_humidity_2m + "%";

    document.getElementById("windSpeed").textContent =
        Math.round(current.wind_speed_10m) + " km/h";

    document.getElementById("feelsLike").textContent =
        Math.round(current.apparent_temperature) + "°C";
}


// Display five-day forecast
function displayForecast(data) {
    const container = document.getElementById("forecastContainer");
    const daily = data.daily;

    container.innerHTML = "";

    for (let i = 0; i < daily.time.length; i++) {
        const date = new Date(daily.time[i] + "T12:00:00");

        const day = date.toLocaleDateString("en-IN", {
            weekday: "short"
        });

        const weather = getWeatherInfo(daily.weather_code[i]);

        const forecastDay = document.createElement("div");
        forecastDay.className = "forecast-day";

        forecastDay.innerHTML = `
            <p>${day}</p>
            <div class="icon" aria-hidden="true">${weather[1]}</div>
            <p>${weather[0]}</p>
            <h3>${Math.round(daily.temperature_2m_max[i])}°C</h3>
            <p class="low">${Math.round(daily.temperature_2m_min[i])}°C</p>
        `;

        container.appendChild(forecastDay);
    }
}


// Search location and update weather
async function searchWeather(input) {
    const query = input.trim();

    if (!query) {
        errorMessage.textContent = "Please enter a city, state or country.";
        return;
    }

    errorMessage.textContent = "";
    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    try {
        const location = await getLocation(query);

        const weatherData = await getWeather(
            location.latitude,
            location.longitude
        );

        displayWeather(weatherData, location);
        displayForecast(weatherData);

    } catch (error) {
        if (error instanceof TypeError) {
            errorMessage.textContent = "Network error. Check your connection and try again.";
        } else {
            errorMessage.textContent = error.message;
        }

    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Search";
    }
}


// Search on button click or Enter key
searchForm.addEventListener("submit", function(event) {
    event.preventDefault();
    searchWeather(cityInput.value);
});


// Load default city
searchWeather("New Delhi");