let cities = [];
let currentCity = null;

async function getWeatherData(lat, lon) {
    try {
        const apiUrl = `http://www.7timer.info/bin/api.pl?lon=${lon}&lat=${lat}&product=civil&output=json`;
        const response = await fetch(apiUrl);
        const data = await response.json();
        
        if (!data.dataseries || data.dataseries.length === 0) {
            throw new Error('No hay datos disponibles');
        } return data.dataseries; 
        
    } catch (error) {
        console.error('Error al obtener datos:', error);
        throw error;
    }
}


function getLoadWeatherImage(weatherCode) {
    console.log('Buscando imagen para código:', weatherCode); // Debug
    
    const weatherImages = {
        'clear': 'images/clear.png',
        'pcloudy': 'images/pcloudy.png', 
        'mcloudy': 'images/mcloudy.png',
        'cloudy': 'images/cloudy.png',
        'humid': 'images/humid.png',
        'lightrain': 'images/lightrain.png',
        'oshower': 'images/oshower.png',
        'ishower': 'images/ishower.png',
        'lightsnow': 'images/lightsnow.png',
        'rain': 'images/rain.png',
        'rainsnow': 'images/rainsnow.png',
        'snow': 'images/snow.png',
        'ts': 'images/tstorm.png',
        'tsrain': 'images/tsrain.png',
        'windy': 'images/windy.png',
        'fog': 'images/fog.png',
        
        // Variaciones con día/noche
        'clearday': 'images/clear.png',
        'clearnight': 'images/clear.png',        
        'pcloudyday': 'images/pcloudy.png',
        'pcloudynight': 'images/pcloudy.png',
        'mcloudyday': 'images/mcloudy.png',
        'mcloudynight': 'images/mcloudy.png', 
        'cloudyday': 'images/cloudy.png',
        'cloudynight': 'images/cloudy.png',
        'humidday': 'images/humid.png',
        'humidnight': 'images/humid.png',
        'lightrainday': 'images/lightrain.png',
        'lightrainnight': 'images/lightrain.png',
        'oshowerday': 'images/oshower.png',
        'oshowernight': 'images/oshower.png',
        'ishowerday': 'images/ishower.png',
        'ishowernight': 'images/ishower.png',
        'lightsnowday': 'images/lightsnow.png',
        'lightsnownight': 'images/lightsnow.png',
        'rainday': 'images/rain.png',
        'rainnight': 'images/rain.png',
        'rainsnowday': 'images/rainsnow.png',
        'rainsnownight': 'images/rainsnow.png',
        'snowday': 'images/snow.png',
        'snownight': 'images/snow.png',
        'tsday': 'images/tstorm.png',
        'tsnight': 'images/tstorm.png',
        'tsrainday': 'images/tsrain.png',
        'tsrainnight': 'images/tsrain.png'
    };
    
    const imagePath = weatherImages[weatherCode] || 'images/clear.png';
    console.log('Imagen seleccionada:', imagePath); // Debug
    return imagePath;
}

function getDateForForecast(daysFromToday) {
    const today = new Date();
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + daysFromToday);
    
    const options = { 
        day: 'numeric', 
        month: 'long' 
    };
    
    return targetDate.toLocaleDateString('es-ES', options);
}

function getDayName(daysFromToday) {
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const today = new Date();
    const targetDate = new Date(today);
    targetDate.setDate(today.getDate() + daysFromToday);
    return days[targetDate.getDay()];
}


function updateForecastDisplay(forecastData) {
    const forecastContainers = document.querySelectorAll('.weather-forecast');
    
    forecastContainers.forEach(container => {
        container.innerHTML = '';
    });
    
    for (let i = 0; i < Math.min(7, forecastContainers.length); i++) {
        if (forecastContainers[i]) {
           
            const dayIndex = i * 8; 
            const dayData = forecastData[dayIndex] || forecastData[i] || forecastData[0];
            
            if (!dayData) {
                console.log('No hay datos para el día', i);
                continue;
            }
            
            console.log('Código del clima recibido:', dayData.weather); // Debug
            console.log('URL de imagen que se genera:', getLoadWeatherImage(dayData.weather)); // Debug
            
            const dayStart = i * 8;
            const dayEnd = Math.min(dayStart + 8, forecastData.length);
            const dayTemps = forecastData.slice(dayStart, dayEnd).map(item => item.temp2m);
            const tempHigh = dayTemps.length > 0 ? Math.max(...dayTemps) : dayData.temp2m;
            const tempLow = dayTemps.length > 0 ? Math.min(...dayTemps) : dayData.temp2m;
            
            const container = forecastContainers[i];
            
            container.innerHTML = `
            <img src="${getLoadWeatherImage(dayData.weather)}" 
            alt="${dayData.weather}" 
            style="width: 100px; height: 90px; object-fit: contain;">
            <div class="weather-forecast-item">
            <div class="day">${i === 0 ? 'Hoy' : getDateForForecast(i)}</div>
            <div class="temp">Alto: ${tempHigh}°C</div>
            <div class="temp">Bajo: ${tempLow}°C</div>
            </div>
            `;
        }
    }
}

async function loadCitiesFromCSV() {
    try {
        const response = await fetch('../city_coordinates.csv');
        const csvText = await response.text();

        cities = parseCSV(csvText);
        populateCitySelect(cities);
        
    } catch (error) {
        console.error('Error al cargar el CSV:', error);
        document.getElementById('citySelect').innerHTML = 
            '<option value="">Error al cargar ciudades</option>';
    }
}

function parseCSV(csvText) {
    const lines = csvText.trim().split('\n');
    const citiesArray = [];
    
    const startIndex = lines[0].includes('country') || lines[0].includes('City') || lines[0].includes('latitude') ? 1 : 0;
    
    for (let i = startIndex; i < lines.length; i++) {
        const line = lines[i].trim();
        if (line) {
            const columns = line.split(',');
        
            const latitude = columns[0]?.trim();
            const longitude = columns[1]?.trim();
            const cityName = columns[2]?.trim();
            const countryName = columns[3]?.trim();
            
            if (cityName && countryName && latitude && longitude) {
                citiesArray.push({
                    name: cityName,
                    country: countryName,
                    lat: parseFloat(latitude),
                    lon: parseFloat(longitude)
                });
            }
        }
    }
    
    return citiesArray;
}

function populateCitySelect(cities) {
    const select = document.getElementById('citySelect');
    
    select.innerHTML = '<option value="">-- Selecciona una ciudad --</option>';
    

    cities.sort((a, b) => a.name.localeCompare(b.name));
    

    cities.forEach((city, index) => {
        const option = document.createElement('option');
        option.value = index;
        option.textContent = `${city.name}, ${city.country}`;
        select.appendChild(option);
    });
}

function getTimezoneFromCoordinates(lat, lon) {
    const timezoneOffset = Math.round(lon / 15);
    return timezoneOffset;
}


function getCityTime(lat, lon) {
    const now = new Date();
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const timezoneOffset = getTimezoneFromCoordinates(lat, lon);
    const cityTime = new Date(utc + (timezoneOffset * 3600000));
    
    return cityTime;
}

function updateTime(cityData = null) {
    let currentTime;
    
    if (cityData && cityData.lat && cityData.lon) {

        currentTime = getCityTime(cityData.lat, cityData.lon);
    } else {

        currentTime = new Date();
    }
    
    const timeString = currentTime.toLocaleTimeString('es-ES', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
    });
    document.getElementById('time').textContent = timeString;
    
    const dateString = currentTime.toLocaleDateString('es-ES', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    document.getElementById('date').textContent = dateString;
}


document.getElementById('citySelect').addEventListener('change', async function(e) {
    const selectedIndex = e.target.value;
    const cityDisplay = document.getElementById('lat-lon');
    const forecastSection = document.querySelector('.future-forecast');
    const loadingIndicator = document.getElementById('loadingIndicator');
    
    if (selectedIndex && cities[selectedIndex]) {
        const cityData = cities[selectedIndex];
        currentCity = cityData; 
        
        cityDisplay.textContent = `${cityData.lat}°, ${cityData.lon}°`;
        cityDisplay.style.display = 'block';
        

        updateTime(cityData);
        
        loadingIndicator.style.display = 'block';
        forecastSection.style.display = 'none';
        
        try {
            const forecastData = await getWeatherData(cityData.lat, cityData.lon);
            updateForecastDisplay(forecastData);
            
            loadingIndicator.style.display = 'none';
            forecastSection.style.display = 'flex';
            
        } catch (error) {
            console.error('Error al obtener el clima:', error.message);
            loadingIndicator.style.display = 'none';
            forecastSection.style.display = 'flex';
        }
    } else {
        currentCity = null;
        cityDisplay.style.display = 'none';
        forecastSection.style.display = 'none';
        loadingIndicator.style.display = 'none';
        
        updateTime();
    }
});


document.addEventListener('DOMContentLoaded', function() {

    updateTime();
    setInterval(() =>updateTime(currentCity), 60000);
    loadCitiesFromCSV();
});
