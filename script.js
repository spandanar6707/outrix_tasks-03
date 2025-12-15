const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherContainer = document.getElementById('weather-container');
const errorMessage = document.getElementById('error-message');
const loading = document.getElementById('loading');

// Weather code mapping
const weatherCodes = {
    0: 'Clear sky',
    1: 'Mainly clear',
    2: 'Partly cloudy',
    3: 'Overcast',
    45: 'Fog',
    48: 'Depositing rime fog',
    51: 'Light drizzle',
    53: 'Moderate drizzle',
    55: 'Dense drizzle',
    56: 'Light freezing drizzle',
    57: 'Dense freezing drizzle',
    61: 'Slight rain',
    63: 'Moderate rain',
    65: 'Heavy rain',
    66: 'Light freezing rain',
    67: 'Heavy freezing rain',
    71: 'Slight snow fall',
    73: 'Moderate snow fall',
    75: 'Heavy snow fall',
    77: 'Snow grains',
    80: 'Slight rain showers',
    81: 'Moderate rain showers',
    82: 'Violent rain showers',
    85: 'Slight snow showers',
    86: 'Heavy snow showers',
    95: 'Thunderstorm',
    96: 'Thunderstorm with slight hail',
    99: 'Thunderstorm with heavy hail'
};

searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) getWeather(city);
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) getWeather(city);
    }
});

async function getWeather(city) {
    try {
        showLoading();
        hideError();
        weatherContainer.classList.add('hidden');

        const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
        const geoResponse = await fetch(geoUrl);
        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error('City not found. Please try again.');
        }

        const { latitude, longitude, name, country } = geoData.results[0];

        const weatherUrl =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
            `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m` +
            `&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`;

        const weatherResponse = await fetch(weatherUrl);
        const weatherData = await weatherResponse.json();

        displayWeather(weatherData, name, country);

    } catch (error) {
        showError(error.message);
    } finally {
        hideLoading();
    }
}

function displayWeather(data, cityName, country) {
    const current = data.current;
    const daily = data.daily;

    document.getElementById('city-name').textContent = `${cityName}, ${country}`;
    document.getElementById('current-temp').textContent = Math.round(current.temperature_2m);
    document.getElementById('weather-condition').textContent =
        weatherCodes[current.weather_code] || 'Unknown';
    document.getElementById('wind-speed').textContent = current.wind_speed_10m;
    document.getElementById('humidity').textContent = current.relative_humidity_2m;

    const forecastContainer = document.getElementById('forecast-container');
    forecastContainer.innerHTML = '';

    for (let i = 0; i < daily.time.length; i++) {
        const date = new Date(daily.time[i]);
        const dayName = date.toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        });

        const maxTemp = Math.round(daily.temperature_2m_max[i]);
        const minTemp = Math.round(daily.temperature_2m_min[i]);
        const code = daily.weather_code[i];

        const forecastItem = document.createElement('div');
        forecastItem.className =
            'glass-card p-4 rounded-xl min-w-[120px] text-center flex flex-col gap-2 shrink-0 text-white transition-transform hover:scale-105';

        forecastItem.innerHTML = `
            <div class="font-semibold text-white/90">${dayName}</div>
            <div class="text-sm text-white/80 h-10 flex items-center justify-center">
                ${weatherCodes[code] || 'Unknown'}
            </div>
            <div class="text-white font-bold text-lg mt-1">
                ${maxTemp}° <span class="text-white/60 text-sm">/ ${minTemp}°</span>
            </div>
        `;

        forecastContainer.appendChild(forecastItem);
    }

    weatherContainer.classList.remove('hidden');
}

function showLoading() {
    loading.classList.remove('hidden');
}

function hideLoading() {
    loading.classList.add('hidden');
}

function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}
