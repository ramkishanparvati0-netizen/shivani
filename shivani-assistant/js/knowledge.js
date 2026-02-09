// Updated knowledge.js with actual API calls
class KnowledgeBase {
    constructor() {
        this.cache = new Map();
        this.userPreferences = JSON.parse(localStorage.getItem('shivaniPrefs')) || {};
        this.setupCacheCleanup();
    }

    // Weather with OpenWeatherMap API
    async getWeather(city = 'auto') {
        const cacheKey = `weather_${city}`;
        
        // Check cache first (5 minutes)
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < 300000) {
                return cached.data;
            }
        }
        
        try {
            let query = city;
            
            // Get location if auto
            if (city === 'auto') {
                const position = await this.getLocation();
                query = `lat=${position.coords.latitude}&lon=${position.coords.longitude}`;
            } else {
                query = `q=${encodeURIComponent(city)}`;
            }
            
            const response = await fetch(
                `${API_CONFIG.WEATHER_BASE_URL}?${query}&appid=${API_CONFIG.WEATHER_API_KEY}&units=metric&lang=hi`
            );
            
            if (!response.ok) throw new Error('Weather API failed');
            
            const data = await response.json();
            
            // Format Hindi response
            const weatherDesc = data.weather[0].description;
            const temp = Math.round(data.main.temp);
            const feelsLike = Math.round(data.main.feels_like);
            const humidity = data.main.humidity;
            const cityName = data.name;
            
            let responseText = `Aaj ${cityName} mein mausam ${weatherDesc} hai. `;
            responseText += `Temperature ${temp}°C hai (feels like ${feelsLike}°C). `;
            responseText += `Humidity ${humidity}% hai. `;
            
            // Add suggestions
            if (temp > 30) responseText += "Bahut garmi hai, paani zaroor piyein! 💧";
            if (temp < 15) responseText += "Thand hai, garam kapde pehniye! 🧥";
            if (data.weather[0].main === 'Rain') responseText += "Baarish ho rahi hai, umbrella le jayein! ☔";
            
            // Cache the response
            this.cache.set(cacheKey, {
                data: responseText,
                timestamp: Date.now()
            });
            
            return responseText;
            
        } catch (error) {
            console.error('Weather error:', error);
            return FALLBACK_RESPONSES.weather;
        }
    }

    // News with NewsAPI
    async getNews(category = 'general', country = 'in') {
        const cacheKey = `news_${category}_${country}`;
        
        if (this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < 600000) { // 10 minutes
                return cached.data;
            }
        }
        
        try {
            const response = await fetch(
                `${API_CONFIG.NEWS_BASE_URL}?country=${country}&category=${category}&pageSize=3&apiKey=${API_CONFIG.NEWS_API_KEY}`
            );
            
            if (!response.ok) throw new Error('News API failed');
            
            const data = await response.json();
            
            if (data.articles.length === 0) {
                return "Aaj ke liye koi breaking news nahi hai.";
            }
            
            let newsText = "Aaj ki top news: ";
            
            data.articles.forEach((article, index) => {
                newsText += `${index + 1}. ${article.title}. `;
            });
            
            newsText += "Ye thi aaj ki mukhy khabar.";
            
            this.cache.set(cacheKey, {
                data: newsText,
                timestamp: Date.now()
            });
            
            return newsText;
            
        } catch (error) {
            console.error('News error:', error);
            return FALLBACK_RESPONSES.news;
        }
    }

    // Wikipedia Search
    async searchWikipedia(query) {
        try {
            const response = await fetch(
                `${API_CONFIG.WIKIPEDIA_BASE_URL}/${encodeURIComponent(query)}?redirect=true`
            );
            
            if (!response.ok) throw new Error('Wikipedia failed');
            
            const data = await response.json();
            
            if (data.type === 'disambiguation') {
                return "Ye ek bahut bada topic hai. Kya aap specific poochhna chahenge?";
            }
            
            if (data.extract) {
                // Simplify and shorten for voice
                let summary = data.extract
                    .replace(/\([^)]*\)/g, '') // Remove parentheses
                    .replace(/\[[^\]]*\]/g, '') // Remove brackets
                    .substring(0, 150);
                
                return summary + '...';
            }
            
            return "Wikipedia par iski jaankari available nahi hai.";
            
        } catch (error) {
            console.error('Wikipedia error:', error);
            return "Internet connection check karein.";
        }
    }

    // Jokes from JokeAPI
    async getJoke() {
        try {
            const response = await fetch(`${API_CONFIG.JOKE_API_URL}?lang=hi`);
            const data = await response.json();
            
            if (data.error) throw new Error('Joke API error');
            
            if (data.type === 'single') {
                return data.joke;
            } else {
                return `${data.setup} ... ${data.delivery}`;
            }
            
        } catch (error) {
            console.error('Joke error:', error);
            // Fallback to local jokes
            const localJokes = [
                "Ek chidiya ne smartphone liya, ab woh Twitter par hai!",
                "Teacher: Tumhare papa kya karte hain? Student: Wo WhatsApp University mein professor hain!",
                "Pappu restaurant gaya aur waiter se poocha: Yeh soup mein swimming sikhaoge?",
                "Dil ki baat: Main bhi Instagram par famous hona chahta hoon!",
                "Doctor: Aapko rest ki zaroorat hai. Patient: Lekin doctor, main toh rest hi kar raha hoon!"
            ];
            return localJokes[Math.floor(Math.random() * localJokes.length)];
        }
    }

    // Facts from API
    async getFact() {
        try {
            const response = await fetch(API_CONFIG.FACTS_API_URL);
            const data = await response.json();
            
            // Translate to Hindi if needed (simplified)
            const fact = data.text;
            const hindiFact = this.translateToHindi(fact);
            
            return hindiFact || fact;
            
        } catch (error) {
            console.error('Fact error:', error);
            const localFacts = [
                "Duniya ka sabse bada dessert Sahara hai, jo puri America jitna bada hai!",
                "Octopus ke teen dil hote hain!",
                "Google ka first name 'Backrub' tha!",
                "Ek din Venus par 243 Earth days ke barabar hota hai!",
                "Apple company ka first logo Newton ke sir par gira hua apple nahi tha!"
            ];
            return localFacts[Math.floor(Math.random() * localFacts.length)];
        }
    }

    // Indian Festivals
    async getFestivalInfo() {
        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth() + 1;
        const day = today.getDate();
        
        try {
            const response = await fetch(
                `${API_CONFIG.FESTIVAL_API_URL}?api_key=${API_CONFIG.FESTIVAL_API_KEY}&country=IN&year=${year}&month=${month}&day=${day}`
            );
            
            const data = await response.json();
            
            if (data.response.holidays.length > 0) {
                const festival = data.response.holidays[0];
                return `Aaj ${festival.name} hai! ${festival.description || 'Badhai ho!'}`;
            }
            
            return "Aaj koi special festival nahi hai, par aap har din special ho!";
            
        } catch (error) {
            console.error('Festival error:', error);
            // Local festival data
            const festivals = {
                '01-14': 'Makar Sankranti',
                '01-26': 'Republic Day',
                '03-08': 'Holi',
                '04-14': 'Baisakhi',
                '08-15': 'Independence Day',
                '10-02': 'Gandhi Jayanti',
                '10-24': 'Diwali',
                '12-25': 'Christmas'
            };
            
            const todayStr = `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            
            if (festivals[todayStr]) {
                return `Aaj ${festivals[todayStr]} hai! Badhai ho!`;
            }
            
            return "Aaj koi major festival nahi hai.";
        }
    }

    // Recipes Database
    getRecipe(dish) {
        const recipes = {
            'chai': `Chai banane ki vidhi:
1. 1 cup paani boil karein
2. 1 cup doodh daalein
3. 2 chammach chai patti
4. Thoda adrak aur elaichi
5. Cheeni taste ke hisaab se
6. 10 minute boil karein
7. Channi se chhaan kar peeyein ☕`,

            'dal': `Arhar dal banane ki vidhi:
1. 1 cup arhar dal dho kar rakh dein
2. 4 cup paani mein dal daalein
3. Haldi aur namak daalein
4. Pressure cooker mein 5-6 seeti lagayein
5. Tadke ke liye ghee garam karein
6. Jeera, lahsun, pyaaz bhune
7. Dal mein tadka laga dein 🍛`,

            'paneer': `Paneer butter masala:
1. Paneer cubes fry karein
2. 4 tomato boil karein aur paste banayein
3. Kadhai mein butter daalein
4. Ginger-garlic paste bhune
5. Tomato paste daalein
6. Garam masala, cream daalein
7. Paneer daal kar 10 minute pakayein 🧀`,

            'omelette': `Masala omelette:
1. 2 ande tor kar katori mein daalein
2. Pyaaz, tamatar, hari mirch kaat kar milayein
3. Namak, mirch daalein
4. Achchi tarah beat karein
5. Tawa garam karein, thoda oil daalein
6. Ande ka mixture daal kar fry karein
7. Dono side se golden brown hone tak pakayein 🍳`
        };
        
        const dishLower = dish.toLowerCase();
        return recipes[dishLower] || "Is dish ki recipe abhi mere database mein nahi hai. Google par search karein!";
    }

    // Currency Converter
    async convertCurrency(amount, from, to) {
        try {
            const response = await fetch(
                `https://api.exchangerate-api.com/v4/latest/${from}`
            );
            
            const data = await response.json();
            const rate = data.rates[to];
            
            if (!rate) {
                return "Ye currency pair available nahi hai.";
            }
            
            const converted = (amount * rate).toFixed(2);
            return `${amount} ${from} = ${converted} ${to}`;
            
        } catch (error) {
            return "Currency convert nahi ho paayi. Internet check karein.";
        }
    }

    // General Search using Google Custom Search
    async generalSearch(query) {
        try {
            const response = await fetch(
                `${API_CONFIG.GOOGLE_BASE_URL}?key=${API_CONFIG.GOOGLE_API_KEY}&cx=${API_CONFIG.GOOGLE_SEARCH_ID}&q=${encodeURIComponent(query)}&num=1`
            );
            
            const data = await response.json();
            
            if (data.items && data.items.length > 0) {
                const result = data.items[0];
                let summary = result.snippet || result.title;
                
                // Shorten for voice response
                if (summary.length > 100) {
                    summary = summary.substring(0, 100) + '...';
                }
                
                return summary;
            }
            
            return "Is bare mein jaankari nahi mil paayi.";
            
        } catch (error) {
            console.error('Search error:', error);
            return FALLBACK_RESPONSES.general;
        }
    }

    // Helper Methods
    async getLocation() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject('Geolocation not supported');
                return;
            }
            
            navigator.geolocation.getCurrentPosition(
                resolve,
                (error) => {
                    console.error('Location error:', error);
                    // Fallback to IP-based location
                    this.getLocationByIP()
                        .then(resolve)
                        .catch(reject);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 0
                }
            );
        });
    }

    async getLocationByIP() {
        try {
            const response = await fetch('https://ipapi.co/json/');
            const data = await response.json();
            
            return {
                coords: {
                    latitude: data.latitude,
                    longitude: data.longitude
                }
            };
        } catch (error) {
            throw new Error('Location unavailable');
        }
    }

    translateToHindi(text) {
        // Simple keyword translation (for demo)
        // In production, use Google Translate API
        const translations = {
            'sun': 'suraj',
            'moon': 'chaand',
            'earth': 'prithvi',
            'water': 'paani',
            'food': 'khana'
        };
        
        let translated = text;
        Object.keys(translations).forEach(english => {
            const hindi = translations[english];
            translated = translated.replace(new RegExp(english, 'gi'), hindi);
        });
        
        return translated;
    }

    setupCacheCleanup() {
        // Clean old cache every hour
        setInterval(() => {
            const now = Date.now();
            for (const [key, value] of this.cache.entries()) {
                if (now - value.timestamp > 3600000) { // 1 hour
                    this.cache.delete(key);
                }
            }
        }, 3600000);
    }

    savePreference(key, value) {
        this.userPreferences[key] = value;
        localStorage.setItem('shivaniPrefs', JSON.stringify(this.userPreferences));
    }

    getPreference(key) {
        return this.userPreferences[key];
    }
}

// Initialize Knowledge Base
const knowledgeBase = new KnowledgeBase();
window.knowledgeBase = knowledgeBase;