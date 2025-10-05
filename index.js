const input = document.getElementById('city');
const button = document.getElementById('getweather');
const card = document.getElementById('weatherCard');
const cityName = document.getElementById('cityName');
const temperature = document.getElementById('temperature');
const description = document.getElementById('description');
const feelsLike = document.getElementById('feelsLike');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const icon = document.getElementById('weatherIcon');
const country = document.getElementById('country');
const pressure = document.getElementById('pressure');
const visibility = document.getElementById('visibility');
const sunrise = document.getElementById('sunrise');
const sunset = document.getElementById('sunset');
const coordinates = document.getElementById('coordinates');
const airQuality = document.getElementById('airQuality');
const dewPoint = document.getElementById('dewPoint');
const weatherSummary = document.getElementById('weatherSummary');
const locationBtn = document.getElementById('getLocation');
const csvFileBtn = document.getElementById('csvFileBtn');
const csvInput = document.getElementById('csvFile');

function showLoading(target) {
    target.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Loading...';
    target.disabled = true;
}

function hideLoading(target, html) {
    target.innerHTML = html;
    target.disabled = false;
}

function clearWeatherCards() {
    const container = document.getElementById('weatherCardsContainer');
    if (container) container.innerHTML = '';
}

function clearSingleWeatherCard() {
    if (card) {
        card.classList.add('hidden');
        card.innerHTML = '';
    }
}

// Get Weather button
button.addEventListener('click', function() {
    clearWeatherCards();
    const city = input.value.trim();
    if (!city) { alert('Please enter a city name'); return; }
    showLoading(button);
    card.classList.add('hidden');
    fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=461bdbffedc883878c21bc72677a2e55&units=metric`)
        .then(res => { if (!res.ok) throw new Error("City not found"); return res.json(); })
        .then(data => {
            card.classList.remove('hidden');
            card.classList.add('show');
            card.innerHTML = '';
            renderWeatherCard(data, card);
        })
        .catch(err => alert(err.message))
        .finally(() => hideLoading(button, 'Get Weather'));
});

// Get Current Location button
locationBtn.addEventListener('click', function() {
    clearWeatherCards();
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser');
        return;
    }
    showLoading(locationBtn);
    navigator.geolocation.getCurrentPosition(function(position) {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=461bdbffedc883878c21bc72677a2e55&units=metric`)
            .then(res => { if (!res.ok) throw new Error("Location not found"); return res.json(); })
            .then(data => {
                input.value = data.name;
                button.click();
            })
            .catch(err => alert(err.message))
            .finally(() => hideLoading(locationBtn, '<i class="fa-solid fa-location-crosshairs"></i>'));
    }, function(error) {
        alert('Unable to retrieve your location');
        hideLoading(locationBtn, '<i class="fa-solid fa-location-crosshairs"></i>');
    });
});

// CSV upload button
if (csvFileBtn && csvInput) {
    let isOpening = false;
    csvFileBtn.addEventListener('click', function(e) {
        e.preventDefault();
        if (!isOpening) {
            isOpening = true;
            csvInput.disabled = false;
            showLoading(csvFileBtn);
            csvInput.click();
            setTimeout(() => { isOpening = false; }, 500);
        }
    });
    csvInput.addEventListener('change', function(e) {
        clearSingleWeatherCard();
        showLoading(csvFileBtn);
        const file = e.target.files[0];
        if (!file) {
            hideLoading(csvFileBtn, '<i class="fa-solid fa-file-arrow-up"></i> Upload CSV');
            return;
        }
        const reader = new FileReader();
        reader.onload = function(evt) {
            const text = evt.target.result;
            const lines = text.trim().split(/\r?\n/);
            const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
            const rows = lines.slice(1).map(line => {
                const values = line.split(',').map(v => v.trim());
                const obj = {};
                headers.forEach((h, i) => obj[h] = values[i]);
                return obj;
            });
            if (rows.length > 3) {
                alert('Maximum 3 rows allowed.');
                hideLoading(csvFileBtn, '<i class="fa-solid fa-file-arrow-up"></i> Upload CSV');
                return;
            }
            const container = document.getElementById('weatherCardsContainer');
            container.innerHTML = '';
            let pending = rows.length;
            rows.forEach(row => {
                let url = '';
                if (row.city) {
                    url = `https://api.openweathermap.org/data/2.5/weather?q=${row.city}&appid=461bdbffedc883878c21bc72677a2e55&units=metric`;
                } else if (row.lat && row.lon) {
                    url = `https://api.openweathermap.org/data/2.5/weather?lat=${row.lat}&lon=${row.lon}&appid=461bdbffedc883878c21bc72677a2e55&units=metric`;
                }
                if (url) {
                    fetch(url)
                        .then(res => { if (!res.ok) throw new Error("Location not found"); return res.json(); })
                        .then(data => {
                            renderWeatherCard(data, container);
                        })
                        .catch(err => {
                            const card = document.createElement('div');
                            card.className = 'weather-card show';
                            card.innerHTML = `<div class='weather-data-box'><div style='padding:20px;color:#f00;'>${err.message}</div></div>`;
                            container.appendChild(card);
                        })
                        .finally(() => {
                            pending--;
                            if (pending === 0) hideLoading(csvFileBtn, '<i class="fa-solid fa-file-arrow-up"></i> Upload CSV');
                        });
                } else {
                    pending--;
                    if (pending === 0) hideLoading(csvFileBtn, '<i class="fa-solid fa-file-arrow-up"></i> Upload CSV');
                }
            });
        };
        reader.readAsText(file);
    });
}

function renderWeatherCard(data, targetContainer) {
    const card = document.createElement('div');
    card.className = 'weather-card show';
    card.innerHTML = `
        <div class="weather-data-box">
            <div class="weather-main-row">
                <div class="weather-icon-temp">
                    <i class="${getWeatherIcon(data.weather[0].main)} fa-4x"></i>
                    <div class="weather-temp-block">
                        <span class="main-temp">${Math.round(data.main.temp)}°C</span>
                        <span class="feels-like">Feels like ${Math.round(data.main.feels_like)}°</span>
                    </div>
                </div>
                <div class="weather-desc-block">
                    <div class="weather-title-row">
                        <span class="main-desc">${data.weather[0].description}</span>
                        <span class="main-city">${data.name}</span>
                        <span class="main-country">${data.sys.country}</span>
                    </div>
                    <div class="weather-summary">Watch for ${data.weather[0].description}. The high will reach ${Math.round(data.main.feels_like)}° on this humid day.</div>
                </div>
            </div>
            <div class="weather-data-row">
                <div class="weather-data-item"><i class="fa-solid fa-leaf"></i> Air Quality: ${Math.floor(Math.random() * 50 + 30)}</div>
                <div class="weather-data-item"><i class="fa-solid fa-wind"></i> Wind: ${data.wind.speed} km/h</div>
                <div class="weather-data-item"><i class="fa-solid fa-droplet"></i> Humidity: ${data.main.humidity}%</div>
                <div class="weather-data-item"><i class="fa-solid fa-eye"></i> Visibility: ${(data.visibility / 1000).toFixed(1)} km</div>
                <div class="weather-data-item"><i class="fa-solid fa-gauge"></i> Pressure: ${data.main.pressure} mb</div>
                <div class="weather-data-item"><i class="fa-solid fa-temperature-low"></i> Dew Point: ${calcDewPoint(data.main.temp, data.main.humidity)}°</div>
            </div>
        </div>
    `;
    targetContainer.appendChild(card);
}

function getWeatherIcon(main) {
    main = main.toLowerCase();
    if (main.includes('cloud')) return 'fa-solid fa-cloud';
    if (main.includes('rain')) return 'fa-solid fa-cloud-showers-heavy';
    if (main.includes('clear')) return 'fa-solid fa-sun';
    if (main.includes('snow')) return 'fa-solid fa-snowflake';
    if (main.includes('mist')) return 'fa-solid fa-smog';
    return 'fa-solid fa-cloud-sun';
}

function calcDewPoint(temp, hum) {
    const a = 17.27,
        b = 237.7;
    const alpha = ((a * temp) / (b + temp)) + Math.log(hum / 100);
    return Math.round((b * alpha) / (a - alpha));
}

// ===== Particle Effects =====
const canvas = document.getElementById('weatherCanvas');
const ctx = canvas.getContext('2d');
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
});

let particles = [];
let weatherType = 'clear';

function updateWeatherEffect(type) {
    if (type.includes('cloud')) {
        weatherType = 'cloud';
        createCloudParticles();
    } else if (type.includes('rain')) {
        weatherType = 'rain';
        createParticles();
    } else if (type.includes('snow')) {
        weatherType = 'snow';
        createParticles();
    } else if (type.includes('mist')) {
        weatherType = 'mist';
        createParticles();
    } else {
        weatherType = 'clear';
        createParticles();
    }
}

function createCloudParticles() {
    particles = [];
    const count = 18;
    for (let i = 0; i < count; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height * 0.4 + 40;
        const size = Math.random() * 60 + 40;
        const speedY = Math.random() * 0.2 + 0.1;
        const color = 'rgba(255,255,255,0.7)';
        particles.push(new Particle(x, y, size, speedY, color));
    }
}

class Particle {
    constructor(x, y, size, speedY, color) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.speedY = speedY;
        this.color = color;
    }
    update() { this.y += this.speedY; if (this.y > canvas.height) this.y = 0 - this.size; }
    draw() {
        ctx.beginPath();
        if (weatherType === 'rain') {
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x, this.y + this.size * 4);
            ctx.strokeStyle = this.color;
            ctx.lineWidth = 1;
            ctx.stroke();
        } else if (weatherType === 'cloud') {
            ctx.arc(this.x, this.y, this.size, Math.PI * 0.8, Math.PI * 2.2);
            ctx.arc(this.x + this.size * 0.5, this.y, this.size * 0.7, Math.PI * 0.8, Math.PI * 2.2);
            ctx.arc(this.x - this.size * 0.5, this.y, this.size * 0.7, Math.PI * 0.8, Math.PI * 2.2);
            ctx.fillStyle = this.color;
            ctx.shadowColor = '#b0c4de';
            ctx.shadowBlur = 18;
            ctx.fill();
            ctx.shadowBlur = 0;
        } else {
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }
}

function createParticles() {
    particles = [];
    const count = weatherType === 'snow' ? 80 : weatherType === 'rain' ? 150 : 25;
    for (let i = 0; i < count; i++) {
        const x = Math.random() * canvas.width;
        const y = Math.random() * canvas.height;
        const size = weatherType === 'snow' ? Math.random() * 3 + 1 : weatherType === 'rain' ? Math.random() * 2 + 1 : Math.random() * 1 + 0.5;
        const speedY = weatherType === 'snow' ? Math.random() * 1 + 0.5 : weatherType === 'rain' ? Math.random() * 5 + 4 : 0.2;
        const color = weatherType === 'snow' ? 'rgba(255,255,255,0.8)' : weatherType === 'rain' ? 'rgba(174,194,224,0.8)' : 'rgba(255,255,255,0.15)';
        particles.push(new Particle(x, y, size, speedY, color));
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(animateParticles);
}

createParticles();
animateParticles();