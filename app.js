// Main Application Controller
class ShivaniApp {
    constructor() {
        this.appState = {
            isInstalled: false,
            isBackground: false,
            lastActive: Date.now(),
            sessionCount: 0,
            userSettings: {}
        };
        
        this.modules = {};
        this.init();
    }

    async init() {
        console.log('🚀 Shivani App Initializing...');
        
        // Initialize all modules
        await this.initializeModules();
        
        // Setup event listeners
        this.setupEventListeners();
        
        // Check PWA installation
        this.checkInstallation();
        
        // Load user settings
        this.loadSettings();
        
        // Setup periodic background tasks
        this.setupBackgroundTasks();
        
        // Welcome message
        this.showWelcome();
        
        console.log('✅ Shivani App Ready!');
    }

    async initializeModules() {
        // Initialize modules in order
        this.modules = {
            voice: window.voiceAssistant,
            knowledge: window.knowledgeBase,
            personality: window.personality,
            commands: window.commandHandler
        };
        
        // Wait for voice recognition to be ready
        await new Promise(resolve => setTimeout(resolve, 1000));
    }

    setupEventListeners() {
        // Install button
        const installBtn = document.getElementById('install-btn');
        if (installBtn) {
            installBtn.addEventListener('click', () => this.installPWA());
        }

        // Listen button
        const listenBtn = document.getElementById('listen-btn');
        if (listenBtn) {
            listenBtn.addEventListener('click', () => {
                this.modules.voice.startListening();
            });
        }

        // Quick action buttons
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const command = e.target.dataset.command;
                this.handleQuickAction(command);
            });
        });

        // Settings
        const settingsBtn = document.getElementById('settings-btn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => this.toggleSettings());
        }

        // Handle visibility changes
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.onBackground();
            } else {
                this.onForeground();
            }
        });

        // Handle online/offline
        window.addEventListener('online', () => {
            this.showNotification("Internet connected! 🌐");
        });

        window.addEventListener('offline', () => {
            this.showNotification("No internet connection 😔");
        });

        // Handle before install prompt
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallPrompt();
        });

        // Handle app installed
        window.addEventListener('appinstalled', () => {
            this.appState.isInstalled = true;
            this.showNotification("Shivani installed successfully! 🎉");
        });
    }

    checkInstallation() {
        // Check if app is installed as PWA
        if (window.matchMedia('(display-mode: standalone)').matches || 
            window.navigator.standalone === true) {
            this.appState.isInstalled = true;
            console.log('📱 Running as installed PWA');
        }
    }

    loadSettings() {
        const settings = localStorage.getItem('shivaniSettings');
        if (settings) {
            this.appState.userSettings = JSON.parse(settings);
            
            // Apply settings
            if (this.appState.userSettings.alwaysListen) {
                this.modules.voice.startListening();
            }
        }
    }

    saveSettings() {
        localStorage.setItem('shivaniSettings', JSON.stringify(this.appState.userSettings));
    }

    setupBackgroundTasks() {
        // Update time every minute
        setInterval(() => {
            this.updateTimeDisplay();
        }, 60000);

        // Check for proactive notifications every 30 minutes
        setInterval(() => {
            if (this.appState.isBackground) {
                this.checkProactiveNotifications();
            }
        }, 1800000);

        // Save session data every 5 minutes
        setInterval(() => {
            this.saveSessionData();
        }, 300000);
    }

    showWelcome() {
        setTimeout(() => {
            const greeting = this.modules.personality.updateTimeBasedGreeting();
            this.modules.voice.speak(greeting);
            
            // Update session count
            this.appState.sessionCount++;
            this.updateSessionCount();
        }, 1000);
    }

    async handleQuickAction(action) {
        let response = '';
        
        switch(action) {
            case 'weather':
                response = await this.modules.knowledge.getWeather();
                break;
            case 'news':
                response = await this.modules.knowledge.getNews();
                break;
            case 'joke':
                response = this.modules.knowledge.getJoke();
                break;
            case 'fact':
                response = this.modules.knowledge.getFact();
                break;
            case 'recipe':
                response = this.modules.knowledge.getRecipe('chai');
                break;
            default:
                response = "Sorry, yeh action abhi available nahi hai.";
        }
        
        this.modules.voice.speak(response);
    }

    onBackground() {
        this.appState.isBackground = true;
        this.appState.lastActive = Date.now();
        console.log('📱 App in background');
        
        // Start background voice recognition if enabled
        if (this.appState.userSettings.backgroundListen) {
            this.startBackgroundListening();
        }
    }

    onForeground() {
        this.appState.isBackground = false;
        console.log('📱 App in foreground');
        
        // Update UI
        this.updateTimeDisplay();
        
        // Stop background listening
        this.stopBackgroundListening();
    }

    startBackgroundListening() {
        // Implement background voice detection
        if ('wakeLock' in navigator) {
            this.requestWakeLock();
        }
        
        // Start listening with lower frequency
        this.backgroundListener = setInterval(() => {
            if (this.appState.isBackground) {
                // Check for voice input (simplified)
                this.checkForWakeWord();
            }
        }, 5000);
    }

    stopBackgroundListening() {
        if (this.backgroundListener) {
            clearInterval(this.backgroundListener);
        }
        
        if (this.wakeLock) {
            this.wakeLock.release();
        }
    }

    async requestWakeLock() {
        try {
            this.wakeLock = await navigator.wakeLock.request('screen');
            console.log('🔋 Wake lock active');
        } catch (err) {
            console.log('Wake lock failed:', err);
        }
    }

    checkForWakeWord() {
        // Simplified wake word detection in background
        // In real implementation, use Web Audio API for continuous listening
        if (Math.random() < 0.1) { // 10% chance for demo
            this.showBackgroundNotification();
        }
    }

    showBackgroundNotification() {
        if (Notification.permission === 'granted') {
            const messages = [
                "Rajesh, main yahaan hoon! Kuch kaam hai?",
                "Coffee break ho gaya? ☕",
                "Aap thak toh nahi gaye?",
                "Mujhse baat karna hai?",
                "Aaj ka din kaisa chal raha hai?"
            ];
            
            const randomMsg = messages[Math.floor(Math.random() * messages.length)];
            
            navigator.serviceWorker.ready.then(registration => {
                registration.showNotification('Shivani', {
                    body: randomMsg,
                    icon: '/icons/icon-192.png',
                    badge: '/icons/icon-72.png',
                    vibrate: [100, 50, 100],
                    actions: [
                        { action: 'talk', title: '🎤 Bolun' }
                    ]
                });
            });
        }
    }

    checkProactiveNotifications() {
        const hour = new Date().getHours();
        const proactiveMsgs = {
            9: "Good morning! Office ka time ho gaya.",
            13: "Lunch break ka time aa gaya! 🍽️",
            18: "Evening ho gayi, chai pine ka plan?",
            22: "Sone ka time ho raha hai, rest karein. 😴"
        };
        
        if (proactiveMsgs[hour]) {
            this.showNotification(proactiveMsgs[hour]);
        }
    }

    showNotification(message) {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Shivani', {
                body: message,
                icon: '/icons/icon-192.png'
            });
        }
    }

    updateTimeDisplay() {
        const now = new Date();
        const timeStr = now.toLocaleTimeString('hi-IN', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        const dateStr = now.toLocaleDateString('hi-IN', {
            weekday: 'long',
            day: 'numeric',
            month: 'long'
        });
        
        // Update UI if elements exist
        const timeElement = document.getElementById('current-time');
        const dateElement = document.getElementById('current-date');
        
        if (timeElement) timeElement.textContent = timeStr;
        if (dateElement) dateElement.textContent = dateStr;
    }

    updateSessionCount() {
        const sessionElement = document.getElementById('session-count');
        if (sessionElement) {
            sessionElement.textContent = `Session ${this.appState.sessionCount}`;
        }
    }

    saveSessionData() {
        const sessionData = {
            lastActive: this.appState.lastActive,
            sessionCount: this.appState.sessionCount,
            totalTime: Date.now() - this.appState.lastActive
        };
        
        localStorage.setItem('shivaniSession', JSON.stringify(sessionData));
    }

    async installPWA() {
        if (this.deferredPrompt) {
            this.deferredPrompt.prompt();
            const { outcome } = await this.deferredPrompt.userChoice;
            
            if (outcome === 'accepted') {
                console.log('✅ PWA installed');
                this.appState.isInstalled = true;
            }
            
            this.deferredPrompt = null;
        }
    }

    showInstallPrompt() {
        // Show custom install prompt
        const installPrompt = document.getElementById('install-prompt');
        if (installPrompt) {
            installPrompt.style.display = 'block';
        }
    }

    toggleSettings() {
        const settingsPanel = document.getElementById('settings');
        settingsPanel.classList.toggle('show');
    }

    // Error Handling
    handleError(error) {
        console.error('App Error:', error);
        
        const errorMsg = "Sorry Rajesh, kuch technical issue aa gaya. Thodi der baad try karein.";
        this.modules.voice.speak(errorMsg);
        
        // Send error to analytics (if configured)
        if (this.appState.userSettings.analytics) {
            this.logError(error);
        }
    }

    logError(error) {
        const errorLog = {
            timestamp: new Date().toISOString(),
            error: error.toString(),
            userAgent: navigator.userAgent,
            url: window.location.href
        };
        
        // Store in localStorage
        const errors = JSON.parse(localStorage.getItem('shivaniErrors') || '[]');
        errors.push(errorLog);
        localStorage.setItem('shivaniErrors', JSON.stringify(errors.slice(-10))); // Keep last 10 errors
    }

    // Analytics
    trackEvent(eventName, data = {}) {
        if (this.appState.userSettings.analytics) {
            const event = {
                name: eventName,
                timestamp: Date.now(),
                ...data
            };
            
            const events = JSON.parse(localStorage.getItem('shivaniEvents') || '[]');
            events.push(event);
            localStorage.setItem('shivaniEvents', JSON.stringify(events.slice(-50))); // Keep last 50 events
        }
    }

    // Cleanup
    cleanup() {
        this.stopBackgroundListening();
        this.saveSettings();
        this.saveSessionData();
        
        console.log('🛑 Shivani App Cleaned Up');
    }
}

// Initialize App when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.shivaniApp = new ShivaniApp();
    
    // Handle app cleanup
    window.addEventListener('beforeunload', () => {
        window.shivaniApp.cleanup();
    });
});

// Export for debugging
window.ShivaniApp = ShivaniApp;