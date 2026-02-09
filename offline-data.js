// offline-data.js - Local database for offline use
const OFFLINE_DATABASE = {
    weather: {
        'delhi': 'Delhi mein aaj thodi dhoop, thodi hawa hai. Temperature 28°C hai.',
        'mumbai': 'Mumbai mein humidity zyada hai. Temperature 32°C hai.',
        'kolkata': 'Kolkata mein baarish ho sakti hai. Temperature 30°C hai.',
        'chennai': 'Chennai mein garmi hai. Temperature 35°C hai.'
    },
    
    news: [
        'India ne aaj cricket match jeeta!',
        'Naya smartphone market mein aaya hai.',
        'Stock market aaj upar gaya hai.',
        'Education sector mein naye reforms aaye hain.'
    ],
    
    jokes: [
        'Ek samay ki baat hai, ek smartphone ne dusre smartphone se pucha: Tumhara battery kitna hai?',
        'Teacher: Tum school kyun nahi aaye? Student: Mera alarm nahi baja!',
        'Pappu doctor ke paas gaya aur bola: Doctor sahab, mujhe internet nahi chal raha!'
    ],
    
    facts: [
        'Ants kabhi soti nahi hain!',
        'Shah Rukh Khan ke 12,000 se zyada fans clubs hain!',
        'Hindi duniya ki 4th sabse zyada boli jaane wali language hai!',
        'India mein har saal 1200 se zyada films banti hain!'
    ],
    
    recipes: {
        'chai': 'Chai banane ke liye paani, doodh, chai patti, cheeni milayein aur boil karein.',
        'dal': 'Dal banane ke liye arhar dal, paani, haldi, namak aur tadka daalein.',
        'rice': 'Chawal banane ke liye 1 cup chawal mein 2 cup paani daalein aur boil karein.'
    }
};

// Export
window.OFFLINE_DATABASE = OFFLINE_DATABASE;