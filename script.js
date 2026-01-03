// API Configuration
const API_KEY = 'b4528abb7109dca282de9bee31ccf070'; // Add quotes around your API key
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// For demo purposes - this will be used if no API key is provided
const USE_MOCK_DATA = false; // Set to false to use real API data

// DOM Elements
const locationInput = document.getElementById('location-input');
const searchBtn = document.getElementById('search-btn');
const locationBtn = document.getElementById('location-btn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const errorMessage = document.getElementById('error-message');
const weatherData = document.getElementById('weather-data');
const forecastCards = document.getElementById('forecast-cards');

// Weather display elements
const cityName = document.getElementById('city-name');
const currentDate = document.getElementById('current-date');
const temperature = document.getElementById('temperature');
const weatherCondition = document.getElementById('weather-condition');
const weatherIcon = document.getElementById('weather-icon');
const feelsLike = document.getElementById('feels-like');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('wind-speed');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');
const uvIndex = document.getElementById('uv-index');

// Current year for footer
document.getElementById('current-year').textContent = new Date().getFullYear();

// Event Listeners
searchBtn.addEventListener('click', () => {
    const location = locationInput.value.trim();
    if (location) {
        getWeatherByCity(location);
    } else {
        showError('Please enter a city name');
    }
});

locationInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

locationBtn.addEventListener('click', getWeatherByLocation);

// Initialize with a default city
window.addEventListener('DOMContentLoaded', () => {
    getWeatherByCity('London');
});

// Get weather by city name
async function getWeatherByCity(city) {
    showLoading();
    
    try {
        if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE' || USE_MOCK_DATA) {
            // Use mock data for demo
            setTimeout(() => {
                displayMockWeatherData(city);
            }, 800);
            return;
        }
        
        // Fetch current weather
        const currentWeatherResponse = await fetch(
            `${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=metric`
        );
        
        if (!currentWeatherResponse.ok) {
            throw new Error('City not found');
        }
        
        const currentWeather = await currentWeatherResponse.json();
        
        // Fetch forecast
        const forecastResponse = await fetch(
            `${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=metric&cnt=5`
        );
        
        if (!forecastResponse.ok) {
            throw new Error('Forecast not available');
        }
        
        const forecast = await forecastResponse.json();
        
        // Process and display data
        displayWeatherData(currentWeather, forecast);
    } catch (err) {
        console.error('Error fetching weather data:', err);
        showError(`Unable to fetch weather data: ${err.message}`);
    }
}

// Get weather by user's location
async function getWeatherByLocation() {
    showLoading();
    
    if (!navigator.geolocation) {
        showError('Geolocation is not supported by your browser');
        return;
    }
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            
            try {
                if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE' || USE_MOCK_DATA) {
                    // Use mock data for demo
                    setTimeout(() => {
                        displayMockWeatherData('Your Location');
                    }, 800);
                    return;
                }
                
                // Fetch current weather
                const currentWeatherResponse = await fetch(
                    `${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`
                );
                
                if (!currentWeatherResponse.ok) {
                    throw new Error('Location not found');
                }
                
                const currentWeather = await currentWeatherResponse.json();
                
                // Fetch forecast
                const forecastResponse = await fetch(
                    `${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&cnt=5`
                );
                
                if (!forecastResponse.ok) {
                    throw new Error('Forecast not available');
                }
                
                const forecast = await forecastResponse.json();
                
                // Process and display data
                displayWeatherData(currentWeather, forecast);
            } catch (err) {
                console.error('Error fetching weather data:', err);
                showError(`Unable to fetch weather data: ${err.message}`);
            }
        },
        (err) => {
            console.error('Geolocation error:', err);
            showError('Unable to retrieve your location. Please allow location access or search for a city manually.');
        }
    );
}

// Display weather data
function displayWeatherData(currentWeather, forecast) {
    // Update current weather
    cityName.textContent = `${currentWeather.name}, ${currentWeather.sys.country}`;
    currentDate.textContent = formatDate(new Date());
    temperature.textContent = Math.round(currentWeather.main.temp);
    weatherCondition.textContent = currentWeather.weather[0].description;
    feelsLike.textContent = `${Math.round(currentWeather.main.feels_like)} °C`;
    humidity.textContent = `${currentWeather.main.humidity} %`;
    windSpeed.textContent = `${(currentWeather.wind.speed * 3.6).toFixed(1)} km/h`;
    pressure.textContent = `${currentWeather.main.pressure} hPa`;
    visibility.textContent = `${(currentWeather.visibility / 1000).toFixed(1)} km`;
    
    // Set weather icon
    setWeatherIcon(currentWeather.weather[0].id, currentWeather.weather[0].icon);
    
    // UV Index is not available in basic API - using a placeholder
    uvIndex.textContent = 'Moderate';
    
    // Display forecast
    displayForecast(forecast);
    
    // Show weather data
    hideLoading();
    weatherData.style.display = 'block';
}

// Display forecast data
function displayForecast(forecast) {
    forecastCards.innerHTML = '';
    
    // Get next 5 days
    const days = forecast.list.slice(0, 5);
    
    days.forEach((day, index) => {
        const date = new Date(day.dt * 1000);
        const dayName = index === 0 ? 'Tomorrow' : formatDay(date);
        const dateString = formatShortDate(date);
        
        const forecastCard = document.createElement('div');
        forecastCard.className = 'forecast-card';
        
        forecastCard.innerHTML = `
            <div class="forecast-day">${dayName}</div>
            <div class="forecast-date">${dateString}</div>
            <div class="forecast-icon">
                ${getWeatherIconHtml(day.weather[0].id)}
            </div>
            <div class="weather-condition">${day.weather[0].description}</div>
            <div class="forecast-temp">
                <span class="temp-high">${Math.round(day.main.temp_max)}°</span>
                <span class="temp-low">${Math.round(day.main.temp_min)}°</span>
            </div>
        `;
        
        forecastCards.appendChild(forecastCard);
    });
}

// Set weather icon based on condition code
function setWeatherIcon(conditionCode, iconCode) {
    let iconClass = 'fas fa-sun'; // Default
    
    // Map OpenWeatherMap condition codes to FontAwesome icons
    if (conditionCode >= 200 && conditionCode < 300) {
        iconClass = 'fas fa-bolt'; // Thunderstorm
    } else if (conditionCode >= 300 && conditionCode < 500) {
        iconClass = 'fas fa-cloud-rain'; // Drizzle
    } else if (conditionCode >= 500 && conditionCode < 600) {
        iconClass = 'fas fa-rain'; // Rain
    } else if (conditionCode >= 600 && conditionCode < 700) {
        iconClass = 'fas fa-snowflake'; // Snow
    } else if (conditionCode >= 700 && conditionCode < 800) {
        iconClass = 'fas fa-smog'; // Atmosphere
    } else if (conditionCode === 800) {
        iconClass = iconCode === '01d' ? 'fas fa-sun' : 'fas fa-moon'; // Clear
    } else if (conditionCode > 800) {
        iconClass = 'fas fa-cloud'; // Clouds
    }
    
    weatherIcon.className = iconClass;
}

// Get weather icon HTML for forecast
function getWeatherIconHtml(conditionCode) {
    let iconClass = 'fas fa-sun'; // Default
    
    // Map OpenWeatherMap condition codes to FontAwesome icons
    if (conditionCode >= 200 && conditionCode < 300) {
        iconClass = 'fas fa-bolt'; // Thunderstorm
    } else if (conditionCode >= 300 && conditionCode < 500) {
        iconClass = 'fas fa-cloud-rain'; // Drizzle
    } else if (conditionCode >= 500 && conditionCode < 600) {
        iconClass = 'fas fa-rain'; // Rain
    } else if (conditionCode >= 600 && conditionCode < 700) {
        iconClass = 'fas fa-snowflake'; // Snow
    } else if (conditionCode >= 700 && conditionCode < 800) {
        iconClass = 'fas fa-smog'; // Atmosphere
    } else if (conditionCode === 800) {
        iconClass = 'fas fa-sun'; // Clear
    } else if (conditionCode > 800) {
        iconClass = 'fas fa-cloud'; // Clouds
    }
    
    return `<i class="${iconClass}"></i>`;
}

// Display mock weather data for demo
function displayMockWeatherData(city) {
    // Mock current weather data
    const mockCurrentWeather = {
        name: city === 'Your Location' ? 'Current Location' : city,
        sys: { country: 'GB' },
        main: {
            temp: 18,
            feels_like: 17,
            humidity: 65,
            pressure: 1013
        },
        weather: [
            { id: 800, description: 'clear sky', icon: '01d' }
        ],
        wind: { speed: 4.1 },
        visibility: 10000
    };
    
    // Mock forecast data
    const mockForecast = {
        list: [
            {
                dt: Date.now() / 1000 + 86400,
                main: { temp_max: 20, temp_min: 16 },
                weather: [{ id: 801, description: 'few clouds' }]
            },
            {
                dt: Date.now() / 1000 + 172800,
                main: { temp_max: 19, temp_min: 15 },
                weather: [{ id: 500, description: 'light rain' }]
            },
            {
                dt: Date.now() / 1000 + 259200,
                main: { temp_max: 21, temp_min: 17 },
                weather: [{ id: 802, description: 'scattered clouds' }]
            },
            {
                dt: Date.now() / 1000 + 345600,
                main: { temp_max: 22, temp_min: 18 },
                weather: [{ id: 800, description: 'clear sky' }]
            },
            {
                dt: Date.now() / 1000 + 432000,
                main: { temp_max: 20, temp_min: 16 },
                weather: [{ id: 803, description: 'broken clouds' }]
            }
        ]
    };
    
    displayWeatherData(mockCurrentWeather, mockForecast);
}

// Utility Functions
function showLoading() {
    loading.style.display = 'flex';
    error.style.display = 'none';
    weatherData.style.display = 'none';
}

function hideLoading() {
    loading.style.display = 'none';
}

function showError(message) {
    errorMessage.textContent = message;
    error.style.display = 'flex';
    loading.style.display = 'none';
    weatherData.style.display = 'none';
}

function hideError() {
    error.style.display = 'none';
}

function formatDate(date) {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
}

function formatShortDate(date) {
    const options = { 
        month: 'short', 
        day: 'numeric' 
    };
    return date.toLocaleDateString('en-US', options);
}

function formatDay(date) {
    const options = { weekday: 'short' };
    return date.toLocaleDateString('en-US', options);
}