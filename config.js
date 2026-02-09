// config.js - API Configuration
const API_CONFIG = {
    // Weather API - OpenWeatherMap
    WEATHER_API_KEY: 'YOUR_OPENWEATHERMAP_API_KEY',
    WEATHER_BASE_URL: 'https://api.openweathermap.org/data/2.5/weather',
    
    // News API - NewsAPI.org
    NEWS_API_KEY: 'YOUR_NEWSAPI_KEY',
    NEWS_BASE_URL: 'https://newsapi.org/v2/top-headlines',
    
    // Wikipedia API
    WIKIPEDIA_BASE_URL: 'https://en.wikipedia.org/api/rest_v1/page/summary',
    
    // Google Custom Search (for general queries)
    GOOGLE_API_KEY: 'YOUR_GOOGLE_API_KEY',
    GOOGLE_SEARCH_ID: 'YOUR_SEARCH_ENGINE_ID',
    GOOGLE_BASE_URL: 'https://www.googleapis.com/customsearch/v1',
    
    // Joke API
    JOKE_API_URL: 'https://v2.jokeapi.dev/joke/Any',
    
    // Quotes API
    QUOTES_API_URL: 'https://api.quotable.io/random',
    
    // Facts API
    FACTS_API_URL: 'https://uselessfacts.jsph.pl/random.json',
    
    // Indian Festivals API
    FESTIVAL_API_URL: 'https://calendarific.com/api/v2/holidays',
    FESTIVAL_API_KEY: 'YOUR_CALENDARIFIC_KEY',
    
    // YouTube API (optional)
    YOUTUBE_API_KEY: 'YOUR_YOUTUBE_API_KEY',
    
    // Open Exchange Rates (currency)
    CURRENCY_API_KEY: 'YOUR_OPENEXCHANGERATES_KEY'
};

// Fallback responses in case APIs fail
const FALLBACK_RESPONSES = {
    weather: "Mausam ki jaankari abhi unavailable hai. Internet check karein.",
    news: "Aaj ki khaas khabar nahi mil paayi.",
    joke: "Ek samay ki baat hai... actually joke yaad nahi aa raha!",
    fact: "Interesting fact abhi unavailable hai.",
    general: "Is bare mein jaankari abhi available nahi hai."
};

// Export for use in other files
window.API_CONFIG = API_CONFIG;
window.FALLBACK_RESPONSES = FALLBACK_RESPONSES;