// Command Handler Module
class CommandHandler {
    constructor() {
        this.commands = {
            // Phone Commands
            'whatsapp': this.openWhatsApp,
            'youtube': this.openYouTube,
            'instagram': this.openInstagram,
            'facebook': this.openFacebook,
            'camera': this.openCamera,
            'music': this.playMusic,
            'stop music': this.stopMusic,
            'wifi on': this.turnOnWifi,
            'wifi off': this.turnOffWifi,
            'data on': this.turnOnData,
            'data off': this.turnOffData,
            'call': this.callContact,
            'message': this.sendMessage,
            'settings': this.openSettings,
            
            // Knowledge Commands
            'weather': this.getWeather,
            'mausam': this.getWeather,
            'news': this.getNews,
            'khabar': this.getNews,
            'joke': this.tellJoke,
            'hasya': this.tellJoke,
            'fact': this.tellFact,
            'tathya':