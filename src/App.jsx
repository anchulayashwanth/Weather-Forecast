import { useState } from "react";
import Search from "./components/Search";
import CurrentWeather from "./components/CurrentWeather";
import Forecast from "./components/Forecast";
import "./App.css";

// Load API key from .env
const API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

function App() {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchWeather = async (city) => {
    if (!city) {
      setError("Please enter a city name.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Fetch current weather
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`
      );
      const weatherData = await weatherRes.json();

      if (Number(weatherData.cod) !== 200) {
        setError(weatherData.message);
        setWeather(null);
        setForecast([]);
        setLoading(false);
        return;
      }

      // Fetch 5-day forecast
      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`
      );
      const forecastData = await forecastRes.json();

      if (Number(forecastData.cod) !== 200 && forecastData.cod !== "200") {
        setError(forecastData.message);
        setForecast([]);
      } else {
        // Convert 3-hour forecast to daily forecast (every 8 entries = 24 hours)
        const dailyForecast = forecastData.list.filter((_, index) => index % 8 === 0);
        setForecast(dailyForecast);
      }

      setWeather(weatherData);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch weather data. Please try again later.");
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <h1>🌤 Weather Forecast</h1>
      <Search onSearch={fetchWeather} />
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
      {weather && <CurrentWeather data={weather} />}
      {forecast?.length > 0 && <Forecast data={forecast} />}
    </div>
  );
}

export default App;
