const cityInput= document.querySelector('.city-input');
const searchBtn = document.querySelector('.search-btn');

const apikey= '10b9dee9684378540eead68f948955c2';

const whetherInfoSection = document.querySelector('.weather-info');
const serchCitySection = document.querySelector('.search-city');
const notFoundSection = document.querySelector('.not-found');

const locationText=document.querySelector('.location-text');
const locationDateText=document.querySelector('.location-datetext');
const weatherSummryImg=document.querySelector('.weather-summry-img');
const tempText=document.querySelector('.temp-txt');
const conditionText=document.querySelector('.condition-txt');
const humidityText=document.querySelector('.humidityValue-txt');
const windspeedText=document.querySelector('.windSpeed-txt');
const getlocBtn=document.querySelector('.getLoc-btn');


const forecastItemsContainer = document.querySelector('.forcast-item-container');


getlocBtn.addEventListener('click',()=>{ 
     getLocationFunction();
})

searchBtn.addEventListener('click',()=>{  
    if(cityInput.value.trim()!=''){
        updateWhetherByCity(cityInput.value)
        // updateWhetherInfo(cityInput.value);
        cityInput.value= '';
        cityInput.blur();
    } 
})
cityInput.addEventListener('keydown', (event)=>{
    if(event.key == 'Enter' && cityInput.value.trim() != ''){
        updateWhetherByCity(cityInput.value)
        // updateWhetherInfo(cityInput.value);
        cityInput.value ='';
        cityInput.blur();
    } 
})


function getCache(key) {
    const cache = localStorage.getItem(key);
    if (!cache) return null;

    const { data, timestamp } = JSON.parse(cache);
    const now = Date.now();

    // Valid for 30 minutes (1800000 ms)
    if (now - timestamp < 30 * 60 * 1000) {
        return data;
    } else {
        localStorage.removeItem(key);
        return null;
    }
}

function setCache(key, data) {
    const cache = {
        data,
        timestamp: Date.now()
    };
    localStorage.setItem(key, JSON.stringify(cache));
}

async function getFetchData(endpoint,querry){
    const cacheKey = `${endpoint}_${querry}`; // unique key per city or lat/lon
    const cachedData = getCache(cacheKey);

    if (cachedData) {
        console.log("Using cached data for", querry);
        return cachedData;
    }

    const apiurl = `https://api.openweathermap.org/data/2.5/${endpoint}?${querry}&appid=${apikey}&units=metric`;

    const responce = await fetch(apiurl);

    const weatherData= await responce.json();
    if (weatherData.cod && weatherData.cod != 200) throw new Error(weatherData.message || "Failed to fetch data");

    setCache(cacheKey, weatherData);
    return weatherData;
}

function getWhetherIcon(id){
    if(id<=232)return 'thunderstorm.png';
    if(id<=321)return 'drizzle.png';
    if(id<=531)return 'rain.png';
    if(id<=622)return 'snow.jpg';
    if(id<=781)return 'atmosphere.png';
    if(id<=800)return 'clear.png';
    else return 'cloud.png';
}

function getCurrrentData(){
    const currentDate = new Date()
    const options = {
        weekday: 'short',
        day:'2-digit',
        month:'short',
    }
    return currentDate.toLocaleDateString('en-GB',options)
}

async function updateWhetherInfo(weatherData){
    // const weatherData = await getFetchData('weather',city)

    if(weatherData.cod !=200){
        showNotFoundSection(notFoundSection);
        return;
    }
    // showNotFoundSection(whetherInfoSection);
    const{
        name:country,
        main:{temp , humidity},
        weather:[{id,main}],
        wind:{speed},
    } = weatherData;

    locationText.textContent = country;
    tempText.textContent = Math.round(temp) + '°C';
    conditionText.textContent=main;
    humidityText.textContent=humidity + "%";
    windspeedText.textContent=speed + 'M/s';
    weatherSummryImg.src = `assets/${getWhetherIcon(id)}`;
    locationDateText.textContent=getCurrrentData()

    await updateForcastInfo(country)
    showNotFoundSection(whetherInfoSection)
}

async function updateForcastInfo(city){
     const forcastData = await getFetchData('forecast',`q=${city}`);
    

    const timeTaken = '12:00:00';
    const todayDate = new Date().toISOString().split('T')[0];

    forecastItemsContainer.innerHTML = ''
    forcastData.list.forEach(forcastWhether =>{
        if(forcastWhether.dt_txt.includes(timeTaken) &&!forcastWhether.dt_txt.includes(todayDate)){
            updateForcastItems(forcastWhether)
        }
    })
}

function updateForcastItems(weatherData){
    // console.log(weatherData);
    const{
        dt_txt : date,
        weather: [{id}],
        main: {temp},
    }= weatherData

    const dateTaken = new Date(date)
    const dateOption = {
        day: '2-digit',
        month: 'short',
    }
    const dateResult = dateTaken.toLocaleDateString('en-US',dateOption)

    const forcastItem=`
        <div class="forcast-item">
            <h5 class="forcast-item-date">${dateResult}</h5>
            <img src="assets/${getWhetherIcon(id)}" class="forcast-item-img" />
            <h5 class="forcast-item-temp">${Math.round(temp)}°C</h5>
        </div>
    `;

    forecastItemsContainer.insertAdjacentHTML('beforeend',forcastItem)
}

function showNotFoundSection(section){
    [whetherInfoSection,serchCitySection,notFoundSection].forEach(section => section.style.display='none');

    if(section==whetherInfoSection){section.style.display = 'block'}else{
        section.style.display = 'block'
    }
}


async function updateWhetherByCity(city){
    try {
        const weatherData = await getFetchData( 'weather',`q=${city}`);
        await updateWhetherInfo(weatherData);
    } catch (error) {
        console.error(error);
        showNotFoundSection(notFoundSection);
    }
}

 function getLocationFunction(){
    if ("geolocation" in navigator) {
  /* geolocation is available */
  navigator.geolocation.getCurrentPosition(
    async (position) => {
    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;
    const weatherData=  await getFetchData('weather',`lat=${latitude}&lon=${longitude}`);
    await updateWhetherInfo(weatherData);
    // Use latitude and longitude to display a map or other location specific info
    console.log(`Latitude: ${latitude}, Longitude: ${longitude}`);
  },
  (error) => {
        console.error("Error getting location:", error.message);
      }
    );
} else {
  /* geolocation IS NOT available */
  console.log("Geolocation is not supported by your browser.");
}
getlocBtn.style.display = "none"
}