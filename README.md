Weather App

A responsive weather app that shows current conditions and a 5-day forecast for any city, state or country. Built with HTML, CSS and vanilla JavaScript using the free Open-Meteo API.

Weather App screenshot

Features
Search by city, state or country (for example "Mumbai", "Kerala" or "Japan")
Add a country or state after a comma to pick the right place, like "Hyderabad, India" or "Paris, Texas"
Current temperature, weather condition, humidity, wind speed and "feels like" temperature
5-day forecast with daily high and low temperatures
Search with the button or the Enter key
Clear error messages for unknown places and network problems
Responsive layout that works on mobile and desktop
Accessible markup with labels and screen reader announcements
Built With
HTML
CSS (Flexbox, Grid and CSS variables)
JavaScript (async/await and the Fetch API)
Open-Meteo Geocoding API to turn place names into coordinates
Open-Meteo Forecast API for weather data
How It Works
The user types a location and submits the search.
The Geocoding API finds the latitude and longitude for that place.
The app checks whether the search is a country, a state or a city and picks the best match.
The Forecast API returns the current weather and the next 5 days for those coordinates.
The page updates with the new data.
Project Structure
weather-app/
├── index.html    # Page structure
├── style.css     # Styling and responsive layout
├── script.js     # API calls and page updates
└── README.md
Future Improvements
Switch between °C and °F
Detect the user's location automatically
Save recent searches
Hourly forecast
Credits

Weather data provided by Open-Meteo under the CC BY 4.0 license.
