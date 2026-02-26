const https = require("https");

const city = process.argv[2];

if (!city) {
  console.log("Please provide a city name.");
  console.log('Example: node index.js "London"');
  process.exit(1);
}

// Step 1: Convert city to coordinates using Open-Meteo Geocoding API
const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`;

https.get(geoUrl, (geoRes) => {
  let geoData = "";

  geoRes.on("data", (chunk) => {
    geoData += chunk;
  });

  geoRes.on("end", () => {
    try {
      const geoJson = JSON.parse(geoData);

      if (!geoJson.results) {
        console.log("City not found.");
        return;
      }

      const { latitude, longitude, name } = geoJson.results[0];

      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;

      https.get(weatherUrl, (weatherRes) => {
        let weatherData = "";

        weatherRes.on("data", (chunk) => {
          weatherData += chunk;
        });

        weatherRes.on("end", () => {
          const weatherJson = JSON.parse(weatherData);
          const temp = weatherJson.current_weather.temperature;

          console.log(`Weather in ${name}: ${temp}°C`);
        });
      }).on("error", () => {
        console.log("Weather API error.");
      });

    } catch (error) {
      console.log("Error processing location data.");
    }
  });

}).on("error", () => {
  console.log("Network error.");
});