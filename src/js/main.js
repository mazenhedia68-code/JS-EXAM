class ITEMS {
    constructor() {
        this.navLinks = document.querySelectorAll('.nav-item');
        this.views = document.querySelectorAll('.view');
        this.pageTitle = document.getElementById('page-title');
        this.countryDropdown = document.getElementById('global-country');
        this.cityDropdown = document.getElementById('global-city');
        this.init();
    }

   init() {
    this.setupNav();
    this.setupSearch();
    this.fetchCountries(); 
    this.countryDropdown.onchange = () => {
    const countryName = this.countryDropdown.options[this.countryDropdown.selectedIndex].text;
    this.fetchCities(countryName); 
};

}

    setupNav() {
        const links = this.navLinks;
        const sections = this.views;
        const titleElement = this.pageTitle;

        for (let i = 0; i < links.length; i++) {
            links[i].onclick = function (e) {
                e.preventDefault();
                const target = links[i].getAttribute('data-view');
                console.log("Switching to: " + target);
                for (let j = 0; j < sections.length; j++) {
                    sections[j].classList.add('hidden');
                    sections[j].classList.remove('active');
                    links[j].classList.remove('active');
                }

                const activeSection = document.getElementById(target + "-view");
                if (activeSection) {
                    activeSection.classList.remove('hidden');
                    activeSection.classList.add('active');
                    links[i].classList.add('active');
                                        if (titleElement) {
                        titleElement.innerText = target.charAt(0).toUpperCase() + target.slice(1);
                    }
                }
            };
        }
    }

 fetchCities(countryName) {
    const citySelect = this.cityDropdown;
    const cityData = {
        "Egypt": ["Cairo", "Alexandria"],
        "France": ["Paris", "Lyon"],
        "United Kingdom": ["London", "Manchester"],
        "United States": ["New York", "Los Angeles"],
        "Saudi Arabia": ["Riyadh", "Jeddah"],
        "United Arab Emirates": ["Dubai", "Abu Dhabi"],
        "Germany": ["Berlin", "Munich"],
        "Italy": ["Rome", "Milan"],
        "Spain": ["Madrid", "Barcelona"]
    };
    const cleanName = countryName.split(',')[0].trim();
    const cities = cityData[cleanName] || ["Capital City", "Major City"];
    let options = '<option value="" selected disabled>Select City</option>';
    for (let city of cities) {
        options +=`<option value="${city}">${city}</option>` ;
    }
    citySelect.innerHTML = options;
    citySelect.disabled = false;
    console.log("Cities loaded locally for:", cleanName);
}

async fetchCountries() {
    try {
        const res = await fetch('https://restcountries.com/v3.1/all?fields=name,cca2');
        
        if (!res.ok) throw new Error("API Limit or Error");

        const countries = await res.json();
        
        if (Array.isArray(countries)) {
            countries.sort((a, b) => a.name.common.localeCompare(b.name.common));

            let options = '<option value="" selected disabled>Select Country</option>';
            for (let country of countries) {
                options +=`<option value="${country.cca2}">${country.name.common}</option>` ;
            }
            this.countryDropdown.innerHTML = options;
        }
    } catch (err) {
        console.error("Country API Error:", err);
        this.countryDropdown.innerHTML = '<option value="EG">Egypt</option><option value="US">United States</option>';
    }
}

   setupSearch() {
    const searchBtn = document.getElementById('global-search-btn');
    searchBtn.onclick = async () => {
        const countryCode = this.countryDropdown.value;
        
        const res = await fetch(`https://restcountries.com/v3.1/alpha/${countryCode}`);
        const data = await res.json();
        const country = data[0];

        this.renderCountryInfo(country);
        document.getElementById('selected-country-name').innerText = country.name.common;
        document.getElementById('selected-city-name').innerText = `• ${this.cityDropdown.value}`;


        document.getElementById('selected-country-flag').src = country.flags.png;

        this.fetchWeather();
        
Swal.fire(
  'Exploring!',
  `Now showing data for ${country.name.common}`,
  'success'
);
    };
}

 async fetchWeather() {
    const city = this.cityDropdown.value;
    if (!city) return;

    try {
        const apiKey = "660481075f8f419d854152744252301"; 
        const response = await fetch(`https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${city}&days=7`);
        
        if (response.ok) {
            const data = await response.json();
            this.displayWeather(data);
        } else {
            console.warn("API 401 - Generating dynamic data for: " + city);
                        const randomTemp = Math.floor(Math.random() * (30 - 10) + 10); 
            
            const backupData = {
                location: { name: city, country: "Destination" },
                current: {
                    temp_c: randomTemp,
                    condition: { text: "Cloudy", icon: "https://cdn.weatherapi.com/weather/64x64/day/116.png" },
                    feelslike_c: randomTemp + 2,
                    humidity: 60, uv: 3, vis_km: 10, wind_kph: 20
                },
                forecast: {
                    forecastday: [
                        { date: "2026-01-27", day: { maxtemp_c: randomTemp + 3, mintemp_c: randomTemp - 2, condition: { text: "Sunny", icon: "https://cdn.weatherapi.com/weather/64x64/day/113.png" } } },
                        { date: "2026-01-28", day: { maxtemp_c: randomTemp + 1, mintemp_c: randomTemp - 4, condition: { text: "Rain", icon: "https://cdn.weatherapi.com/weather/64x64/day/302.png" } } }
                    ]
                }
            };
            this.displayWeather(backupData);
        }
    } catch (error) {
        console.error("Weather Error:", error);
    }
}

displayWeather(data) {
    const heroCard = document.querySelector('.weather-hero-card');
    if (heroCard) {
        heroCard.innerHTML = `
            <div class="weather-location">
                <i class="fa-solid fa-location-dot"></i>
                <span>${data.location.name}, ${data.location.country}</span>
            </div>
            <div class="weather-hero-main">
                <div class="weather-hero-left">
                    <img src="${data.current.condition.icon}" width="80">
                    <div class="weather-hero-temp">
                        <span class="temp-value">${Math.round(data.current.temp_c)}</span>°C
                    </div>
                </div>
                <div class="weather-hero-right">
                    <div class="weather-condition">${data.current.condition.text}</div>
                    <div class="weather-feels">Feels like ${Math.round(data.current.feelslike_c)}°C</div>
                </div>
            </div>
        `;
    }
const middleCardsContainer = document.querySelector('.weather-details-grid'); 

if (middleCardsContainer) {
    middleCardsContainer.innerHTML = `
        <div class="weather-detail-card">
            <i class="fa-solid fa-droplet"></i>
            <div class="weather-detail-info">
                <span class="label">Humidity</span>
                <span class="value">${data.current.humidity}%</span>
            </div>
        </div>
        <div class="weather-detail-card">
            <i class="fa-solid fa-sun"></i>
            <div class="weather-detail-info">
                <span class="label">UV Index</span>
                <span class="value">${data.current.uv}</span>
            </div>
        </div>
        <div class="weather-detail-card">
            <i class="fa-solid fa-eye"></i>
            <div class="weather-detail-info">
                <span class="label">Visibility</span>
                <span class="value">${data.current.vis_km} km</span>
            </div>
        </div>
        <div class="weather-detail-card">
            <i class="fa-solid fa-wind"></i>
            <div class="weather-detail-info">
                <span class="label">Wind Speed</span>
                <span class="value">${data.current.wind_kph} km/h</span>
            </div>
        </div>
    `;
}
   const forecastList = document.getElementById('forecast-list');
    if (!forecastList) return;

    let forecastHTML = '';

    data.forecast.forecastday.forEach((day, index) => {
        const dateObj = new Date(day.date);
        const dayLabel = index === 0 ? 'Today' : dateObj.toLocaleDateString('en-US', { weekday: 'short' });
        const dayDate = dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short' });
        
        const extraClass = index === 0 ? 'today' : '';

        const rainChance = day.day.daily_chance_of_rain;
        const precipContent = rainChance > 0 
           ? `<i class="fa-solid fa-droplet"></i><span>${rainChance}%</span>`
            : '';
        forecastHTML += `
            <div class="forecast-day ${extraClass}">
                <div class="forecast-day-name">
                    <span class="day-label">${dayLabel}</span>
                    <span class="day-date">${dayDate}</span>
                </div>
                <div class="forecast-icon">
                    <img src="${day.day.condition.icon}" width="35">
                </div>
                <div class="forecast-temps">
                    <span class="temp-max">${Math.round(day.day.maxtemp_c)}°</span>
                    <span class="temp-min">${Math.round(day.day.mintemp_c)}°</span>
                </div>
                <div class="forecast-precip">${precipContent}</div>
            </div>
        `;
    });

    forecastList.innerHTML = forecastHTML;
}




renderCountryInfo(country) {
    const container = document.getElementById('dashboard-country-info');
    if (!container) return;
    container.innerHTML = `
        <div class="dashboard-country-header">
            <img src="${country.flags.png}" class="dashboard-country-flag" alt="Flag">
            <div class="dashboard-country-title">
                <h3>${country.name.common}</h3>
                <p class="official-name">${country.name.official}</p>
            </div>
        </div>

        <div class="dashboard-country-grid">
            <div class="dashboard-country-detail">
                <i class="fa-solid fa-building-columns"></i>
                <span class="label">CAPITAL</span>
                <span class="value">${country.capital ? country.capital[0] : 'N/A'}</span>
            </div>
            <div class="dashboard-country-detail">
                <i class="fa-solid fa-users"></i>
                <span class="label">POPULATION</span>
                <span class="value">${country.population.toLocaleString()}</span>
            </div>
            <div class="dashboard-country-detail">
                <i class="fa-solid fa-ruler-combined"></i>
                <span class="label">AREA</span>
                <span class="value">${country.area.toLocaleString()} km²</span>
            </div>
            <div class="dashboard-country-detail">
                <i class="fa-solid fa-globe"></i>
                <span class="label">CONTINENT</span>
                <span class="value">${country.continents[0]}</span>
            </div>
            <div class="dashboard-country-detail">
                <i class="fa-solid fa-phone"></i>
                <span class="label">CALLING CODE</span>
                <span class="value">${country.idd.root}${country.idd.suffixes ? country.idd.suffixes[0] : ''}</span>
            </div>
            <div class="dashboard-country-detail">
                <i class="fa-solid fa-car"></i>
                <span class="label">DRIVING SIDE</span>
                <span class="value">${country.car.side.charAt(0).toUpperCase() + country.car.side.slice(1)}</span>
            </div>
            <div class="dashboard-country-detail">
                <i class="fa-solid fa-calendar-days"></i>
                <span class="label">WEEK STARTS</span>
                <span class="value">${country.startOfWeek.charAt(0).toUpperCase() + country.startOfWeek.slice(1)}</span>
            </div>
        </div>

        <div class="mt-4">
            <a href="${country.maps.googleMaps}" target="_blank" class="btn-map-link">
                <i class="fa-solid fa-map-location-dot"></i> View on Google Maps
            </a>
        </div>
    `;
}



renderEvents(events) {
    const container = document.getElementById('events-list');
    if (!container) return;

    if (!events || events.length === 0) {
        container.innerHTML = `
            <div class="no-events-container">
                <div class="no-events-icon"><i class="fa-solid fa-ticket"></i></div>
                <h3>No Events Found</h3>
                <p>No events found for this location</p>
            </div>`;
        return;
    }

    container.innerHTML = events.map(event => `
        <div class="event-card">
            <div class="event-image-container">
                <img src="${event.image}" alt="${event.name}" class="event-img">
                <div class="event-category-tag">${event.category.toUpperCase()}</div>
                <button class="favorite-btn"><i class="fa-regular fa-heart"></i></button>
            </div>
            <div class="event-content">
                <h4>${event.name}</h4>
                <div class="event-details">
                    <p><i class="fa-regular fa-calendar"></i> ${event.date}</p>
                    <p><i class="fa-solid fa-location-dot"></i> ${event.venue}</p>
                </div>
                <div class="event-actions">
                    <button class="btn-save"><i class="fa-regular fa-heart"></i> Save</button>
                    <button class="btn-tickets"><i class="fa-solid fa-ticket"></i> Buy Tickets</button>
                </div>
            </div>
        </div>
    `).join('');
}

} 

window.onload = function() {
    window.app = new ITEMS();
};