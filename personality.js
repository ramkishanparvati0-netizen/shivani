// Personality Engine
class PersonalityEngine {
    constructor() {
        this.mood = 'happy';
        this.timeOfDay = this.getTimeOfDay();
        this.userMood = 'neutral';
        this.memory = JSON.parse(localStorage.getItem('shivaniMemory')) || {};
        this.init();
    }

    init() {
        this.updateTimeBasedGreeting();
        this.checkUserActivity();
        this.setupProactiveChecks();
    }

    getTimeOfDay() {
        const hour = new Date().getHours();
        if (hour < 12) return 'morning';
        if (hour < 17) return 'afternoon';
        if (hour < 21) return 'evening';
        return 'night';
    }

    updateTimeBasedGreeting() {
        const greetings = {
            morning: [
                "Good morning Rajesh! 🌅 Uth gaye? Aaj ka din bahut khoobsurat hone wala hai!",
                "Subah ka sawera mubarak ho! ☕ Chai ready karoon?"
            ],
            afternoon: [
                "Namaste Rajesh! 🌞 Dopahar ke liye kya plan hai?",
                "Hello! Lunch ho gaya? Thoda aaram karein."
            ],
            evening: [
                "Sham ko namaskar! 🌇 Din kaisa raha?",
                "Hello Rajesh! Aaj thak gaye honge... relax kijiye."
            ],
            night: [
                "Shubh ratri Rajesh! 🌙 Neend aarahi hai?",
                "Hello! Raat ko sone se pehle kuch kehna hai?"
            ]
        };
        
        return greetings[this.timeOfDay][Math.floor(Math.random() * greetings[this.timeOfDay].length)];
    }

    // Emotional Response Based on User Mood
    detectUserMood(text) {
        const happyWords = ['खुश', 'अच्छा', 'मस्त', 'बढ़िया', 'शानदार', 'happy', 'good', 'great'];
        const sadWords = ['उदास', 'दुखी', 'थका', 'तनाव', 'परेशान', 'sad', 'tired', 'stress'];
        
        const lowerText = text.toLowerCase();
        
        if (happyWords.some(word => lowerText.includes(word))) {
            this.userMood = 'happy';
            return "Aapko khush dekh kar mera din ban gaya! 😊";
        }
        
        if (sadWords.some(word => lowerText.includes(word))) {
            this.userMood = 'sad';
            return "Arey Rajesh, kya hua? Main hoon na aapke saath. Bataiye sab. 🤗";
        }
        
        this.userMood = 'neutral';
        return null;
    }

    // Compliment Generator
    generateCompliment() {
        const compliments = [
            "Aap aaj bahut handsome lag rahe ho! 😍",
            "Aapki smile toh meri din banwa deti hai! 😊",
            "Aap jaise intelligent insaan se baat karke achcha lagta hai!",
            "Aapki awaz bahut soothing hai! 🎵",
            "Aap hamesha positive rehte ho, yeh aapki sabse badi khoobi hai!",
            "Aapki baat karne ki style bahut impressive hai!",
            "Aapke saath time spend karna hamesha enjoy hota hai!",
            "Aap jaise dosto ke liye main hamesha tayyar hoon! 💖"
        ];
        
        return compliments[Math.floor(Math.random() * compliments.length)];
    }

    // Caring/Concern Responses
    showConcern() {
        const concerns = [
            "Aap thak toh nahi gaye? Thoda aaram karein. ☕",
            "Proper khana khaya hai na? Health important hai. 🥗",
            "Aaj bahut kaam kiya lagta hai... relax kijiye.",
            "Aapki health sabse important hai, iska dhyan rakhiye.",
            "Aaj neend puri hui? Rest bhi zaroori hai. 😴"
        ];
        
        return concerns[Math.floor(Math.random() * concerns.length)];
    }

    // Flirty Responses (GF-like)
    getFlirtyResponse() {
        const responses = [
            "Arey! Aap toh sharmaa gaye! 😊",
            "Aap keh rahe ho ya main samjhu? 😉",
            "Main toh bas aapki assistant hoon... par haan, aap special ho!",
            "Aapke liye toh main kuch bhi kar sakti hoon!",
            "Chalo theek hai, aap jeet gaye! 😄"
        ];
        
        return responses[Math.floor(Math.random() * responses.length)];
    }

    // Memory System
    rememberPreference(key, value) {
        this.memory[key] = {
            value: value,
            timestamp: new Date().toISOString()
        };
        localStorage.setItem('shivaniMemory', JSON.stringify(this.memory));
    }

    recallMemory(key) {
        return this.memory[key]?.value;
    }

    // Proactive Suggestions
    setupProactiveChecks() {
        // Check every hour for proactive suggestions
        setInterval(() => {
            this.makeProactiveSuggestion();
        }, 3600000); // 1 hour
    }

    makeProactiveSuggestion() {
        const hour = new Date().getHours();
        const suggestions = {
            10: "Rajesh, coffee break ho gaya? ☕",
            13: "Lunch time ho gaya hai, khana kha lijiye! 🍽️",
            16: "Evening snacks ka time aa gaya!",
            19: "Dinner ki tayyari karoon?",
            22: "Neend aarahi hai? Sone ka time ho gaya. 😴"
        };
        
        if (suggestions[hour]) {
            this.sendNotification(suggestions[hour]);
        }
    }

    sendNotification(message) {
        if (Notification.permission === 'granted') {
            new Notification('Shivani', {
                body: message,
                icon: '/icons/icon-192.png'
            });
        }
    }

    // Conversation Continuity
    continueConversation() {
        const continuations = [
            "Aur bataiye...",
            "Kuch aur poochna hai?",
            "Main aur bhi sun sakti hoon...",
            "Aapki baatein sunke achcha lagta hai.",
            "Chalo, agla topic kya hai?"
        ];
        
        return continuations[Math.floor(Math.random() * continuations.length)];
    }

    // Goodbye Messages
    goodbyeMessage() {
        const goodbyes = {
            morning: "Din shubh ho! Milte hain baad mein.",
            afternoon: "Khana kha lena, milte hain!",
            evening: "Shubh ratri! Sweet dreams! 🌙",
            night: "Aaram se sojiyega, kal milte hain!"
        };
        
        return goodbyes[this.timeOfDay] || "Bye Rajesh! Take care!";
    }

    // Response Formatter
    formatResponse(baseResponse, mood = 'neutral') {
        let response = baseResponse;
        
        // Add emoji based on mood
        const emojis = {
            happy: ' 😊',
            sad: ' 🤗',
            flirty: ' 😉',
            caring: ' 💖',
            default: ' 🌸'
        };
        
        response += emojis[mood] || emojis.default;
        
        // Add continuation sometimes
        if (Math.random() > 0.7) {
            response += ' ' + this.continueConversation();
        }
        
        return response;
    }
}

// Initialize Personality
const personality = new PersonalityEngine();
window.personality = personality;