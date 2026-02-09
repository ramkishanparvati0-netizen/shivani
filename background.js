// Background Service Controller
class BackgroundService {
    constructor() {
        this.isActive = false;
        this.tasks = new Map();
        this.notificationInterval = null;
        this.init();
    }

    async init() {
        console.log('🔧 Background Service Initializing...');
        
        // Register service worker
        await this.registerServiceWorker();
        
        // Request notification permission
        await this.requestNotificationPermission();
        
        // Setup background sync
        this.setupBackgroundSync();
        
        // Setup periodic tasks
        this.setupPeriodicTasks();
        
        // Setup network monitoring
        this.setupNetworkMonitoring();
        
        // Setup battery monitoring
        this.setupBatteryMonitoring();
        
        this.isActive = true;
        console.log('✅ Background Service Ready');
    }

    async registerServiceWorker() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/service-worker.js');
                console.log('👷 Service Worker registered:', registration);
                
                // Listen for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    console.log('🔄 Service Worker update found');
                    
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            this.showUpdateNotification();
                        }
                    });
                });
                
                this.serviceWorker = registration;
            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        }
    }

    async requestNotificationPermission() {
        if ('Notification' in window) {
            if (Notification.permission === 'default') {
                const permission = await Notification.requestPermission();
                console.log('🔔 Notification permission:', permission);
            }
        }
    }

    setupBackgroundSync() {
        if ('serviceWorker' in navigator && 'SyncManager' in window) {
            navigator.serviceWorker.ready.then(registration => {
                this.syncRegistration = registration;
                
                // Register sync tags
                this.registerSyncTags();
            });
        }
    }

    registerSyncTags() {
        const syncTags = [
            'shivani-notifications',
            'shivani-updates',
            'shivani-backup'
        ];
        
        syncTags.forEach(tag => {
            this.syncRegistration.sync.register(tag).catch(err => {
                console.log('Sync registration failed:', err);
            });
        });
    }

    setupPeriodicTasks() {
        // Task 1: Health check every 15 minutes
        this.addTask('health-check', 900000, () => {
            this.performHealthCheck();
        });
        
        // Task 2: Data backup every hour
        this.addTask('data-backup', 3600000, () => {
            this.backupUserData();
        });
        
        // Task 3: Cache cleanup every 6 hours
        this.addTask('cache-cleanup', 21600000, () => {
            this.cleanupCache();
        });
        
        // Task 4: Proactive notifications
        this.startProactiveNotifications();
    }

    addTask(name, interval, callback) {
        const taskId = setInterval(callback, interval);
        this.tasks.set(name, taskId);
    }

    removeTask(name) {
        const taskId = this.tasks.get(name);
        if (taskId) {
            clearInterval(taskId);
            this.tasks.delete(name);
        }
    }

    startProactiveNotifications() {
        // Send proactive notifications at strategic times
        this.notificationInterval = setInterval(() => {
            this.sendProactiveNotification();
        }, 7200000); // Every 2 hours
    }

    async sendProactiveNotification() {
        if (!this.canSendNotification()) return;
        
        const notifications = this.getProactiveNotifications();
        const notification = notifications[Math.floor(Math.random() * notifications.length)];
        
        // Send via service worker
        if (this.serviceWorker) {
            this.serviceWorker.active.postMessage({
                type: 'PROACTIVE_NOTIFICATION',
                data: notification
            });
        }
    }

    getProactiveNotifications() {
        const hour = new Date().getHours();
        
        const notifications = [
            "Rajesh, coffee break ho gaya? ☕",
            "Aap thak toh nahi gaye? Thoda aaram karein.",
            "Aaj ka kaam khatam ho gaya?",
            "Dinner ka plan kya hai? 🍽️",
            "Aaj aapka din kaisa raha?",
            "Kuch interesting hua aaj?",
            "Weather update chahiye? 🌤️",
            "Latest news sunoge? 📰",
            "Ek joke sunaun? 😄",
            "Aapko yaad dilana tha... main hamesha aapke saath hoon 💖"
        ];
        
        // Time-specific notifications
        if (hour >= 22 || hour <= 6) {
            notifications.push(
                "Raat ho gayi, sone ka time! 😴",
                "Aapko neend aa rahi hai?"
            );
        }
        
        if (hour >= 12 && hour <= 14) {
            notifications.push(
                "Lunch time ho gaya! Khana kha lijiye.",
                "Dopahar ki thandai chahiye? 🥤"
            );
        }
        
        if (hour >= 16 && hour <= 18) {
            notifications.push(
                "Evening snack ka time aa gaya!",
                "Chai pine ka plan hai? ☕"
            );
        }
        
        return notifications;
    }

    canSendNotification() {
        // Don't send at night
        const hour = new Date().getHours();
        if (hour >= 22 || hour <= 7) return false;
        
        // Check notification permission
        if (Notification.permission !== 'granted') return false;
        
        // Don't send too frequently
        const lastNotification = localStorage.getItem('lastNotification');
        if (lastNotification) {
            const lastTime = parseInt(lastNotification);
            if (Date.now() - lastTime < 3600000) return false; // 1 hour cooldown
        }
        
        return true;
    }

    async performHealthCheck() {
        const health = {
            timestamp: new Date().toISOString(),
            online: navigator.onLine,
            storage: await this.checkStorage(),
            battery: await this.getBatteryStatus(),
            memory: performance.memory ? {
                usedJSHeapSize: performance.memory.usedJSHeapSize,
                totalJSHeapSize: performance.memory.totalJSHeapSize
            } : null
        };
        
        console.log('❤️ Health Check:', health);
        
        // Store health data
        this.storeHealthData(health);
        
        // Alert if storage is low
        if (health.storage.usage > 0.9) {
            this.showStorageWarning();
        }
    }

    async checkStorage() {
        if ('storage' in navigator && 'estimate' in navigator.storage) {
            const estimate = await navigator.storage.estimate();
            return {
                usage: estimate.usage / estimate.quota,
                quota: estimate.quota,
                usageDetails: estimate.usageDetails
            };
        }
        return { usage: 0, quota: 0 };
    }

    async getBatteryStatus() {
        if ('getBattery' in navigator) {
            try {
                const battery = await navigator.getBattery();
                return {
                    level: battery.level,
                    charging: battery.charging,
                    chargingTime: battery.chargingTime,
                    dischargingTime: battery.dischargingTime
                };
            } catch (err) {
                console.log('Battery API not available');
                return null;
            }
        }
        return null;
    }

    storeHealthData(healthData) {
        const healthLogs = JSON.parse(localStorage.getItem('healthLogs') || '[]');
        healthLogs.push(healthData);
        
        // Keep only last 100 logs
        if (healthLogs.length > 100) {
            healthLogs.splice(0, healthLogs.length - 100);
        }
        
        localStorage.setItem('healthLogs', JSON.stringify(healthLogs));
    }

    showStorageWarning() {
        if (this.canSendNotification()) {
            this.showNotification(
                "Storage Warning",
                "Shivani ka storage almost full ho gaya hai. Please cache clear karein."
            );
        }
    }

    async backupUserData() {
        try {
            const backupData = {
                timestamp: new Date().toISOString(),
                preferences: localStorage.getItem('shivaniPrefs'),
                memory: localStorage.getItem('shivaniMemory'),
                settings: localStorage.getItem('shivaniSettings'),
                conversations: this.getRecentConversations()
            };
            
            // Store backup in IndexedDB
            await this.storeInIndexedDB('backups', backupData);
            
            console.log('💾 Backup completed');
            
            // Clean old backups
            this.cleanOldBackups();
            
        } catch (error) {
            console.error('Backup failed:', error);
        }
    }

    async storeInIndexedDB(storeName, data) {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('ShivaniDB', 1);
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                if (!db.objectStoreNames.contains(storeName)) {
                    db.createObjectStore(storeName, { keyPath: 'timestamp' });
                }
            };
            
            request.onsuccess = (event) => {
                const db = event.target.result;
                const transaction = db.transaction(storeName, 'readwrite');
                const store = transaction.objectStore(storeName);
                
                const addRequest = store.add(data);
                addRequest.onsuccess = () => resolve();
                addRequest.onerror = () => reject(addRequest.error);
            };
            
            request.onerror = () => reject(request.error);
        });
    }

    cleanOldBackups() {
        // Keep only last 7 days of backups
        const sevenDaysAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
        
        const request = indexedDB.open('ShivaniDB', 1);
        request.onsuccess = (event) => {
            const db = event.target.result;
            const transaction = db.transaction('backups', 'readwrite');
            const store = transaction.objectStore('backups');
            const index = store.index('timestamp');
            
            const range = IDBKeyRange.upperBound(sevenDaysAgo);
            const deleteRequest = index.openCursor(range);
            
            deleteRequest.onsuccess = (event) => {
                const cursor = event.target.result;
                if (cursor) {
                    cursor.delete();
                    cursor.continue();
                }
            };
        };
    }

    getRecentConversations() {
        const convos = [];
        const messages = document.querySelectorAll('.message');
        
        messages.forEach(msg => {
            const text = msg.querySelector('.bubble')?.textContent;
            const sender = msg.classList.contains('shivani-message') ? 'shivani' : 'user';
            
            if (text) {
                convos.push({
                    text: text.substring(0, 100),
                    sender: sender,
                    timestamp: new Date().toISOString()
                });
            }
        });
        
        return convos.slice(-10); // Last 10 messages
    }

    async cleanupCache() {
        if (this.serviceWorker) {
            try {
                const cacheNames = await caches.keys();
                
                for (const cacheName of cacheNames) {
                    if (cacheName.startsWith('shivani-')) {
                        await caches.delete(cacheName);
                        console.log('🗑️ Cache deleted:', cacheName);
                    }
                }
                
                // Clear old localStorage items
                this.clearOldLocalStorage();
                
            } catch (error) {
                console.error('Cache cleanup failed:', error);
            }
        }
    }

    clearOldLocalStorage() {
        const oneWeekAgo = Date.now() - (7 * 24 * 60 * 60 * 1000);
        
        // Clear old health logs
        const healthLogs = JSON.parse(localStorage.getItem('healthLogs') || '[]');
        const recentLogs = healthLogs.filter(log => 
            new Date(log.timestamp).getTime() > oneWeekAgo
        );
        localStorage.setItem('healthLogs', JSON.stringify(recentLogs));
        
        // Clear old errors
        localStorage.removeItem('shivaniErrors');
    }

    setupNetworkMonitoring() {
        // Monitor network quality
        if ('connection' in navigator) {
            const connection = navigator.connection;
            
            connection.addEventListener('change', () => {
                this.onNetworkChange(connection);
            });
            
            this.currentNetwork = {
                type: connection.type,
                effectiveType: connection.effectiveType,
                downlink: connection.downlink,
                rtt: connection.rtt
            };
        }
    }

    onNetworkChange(connection) {
        const newNetwork = {
            type: connection.type,
            effectiveType: connection.effectiveType,
            downlink: connection.downlink,
            rtt: connection.rtt
        };
        
        console.log('📶 Network changed:', newNetwork);
        
        // Adjust behavior based on network
        if (newNetwork.effectiveType === 'slow-2g' || newNetwork.effectiveType === '2g') {
            this.enableLowBandwidthMode();
        } else {
            this.disableLowBandwidthMode();
        }
        
        this.currentNetwork = newNetwork;
    }

    enableLowBandwidthMode() {
        // Reduce background tasks
        this.removeTask('data-backup');
        this.removeTask('cache-cleanup');
        
        // Disable proactive notifications
        if (this.notificationInterval) {
            clearInterval(this.notificationInterval);
        }
        
        console.log('🌐 Low bandwidth mode enabled');
    }

    disableLowBandwidthMode() {
        // Restore tasks if needed
        if (!this.tasks.has('data-backup')) {
            this.addTask('data-backup', 3600000, () => this.backupUserData());
        }
        
        // Restart proactive notifications
        this.startProactiveNotifications();
        
        console.log('🌐 Normal mode restored');
    }

    setupBatteryMonitoring() {
        if ('getBattery' in navigator) {
            navigator.getBattery().then(battery => {
                battery.addEventListener('levelchange', () => {
                    this.onBatteryLevelChange(battery.level);
                });
                
                battery.addEventListener('chargingchange', () => {
                    this.onChargingChange(battery.charging);
                });
                
                this.currentBattery = {
                    level: battery.level,
                    charging: battery.charging
                };
            });
        }
    }

    onBatteryLevelChange(level) {
        console.log('🔋 Battery level:', level);
        
        // Save battery by reducing tasks when low
        if (level < 0.2) {
            this.enableBatterySaver();
        } else if (level > 0.3) {
            this.disableBatterySaver();
        }
        
        this.currentBattery.level = level;
    }

    onChargingChange(isCharging) {
        console.log('🔌 Charging:', isCharging);
        this.currentBattery.charging = isCharging;
    }

    enableBatterySaver() {
        // Reduce background activity
        this.removeTask('health-check');
        this.removeTask('data-backup');
        
        if (this.notificationInterval) {
            clearInterval(this.notificationInterval);
        }
        
        console.log('🔋 Battery saver enabled');
    }

    disableBatterySaver() {
        // Restore tasks
        if (!this.tasks.has('health-check')) {
            this.addTask('health-check', 900000, () => this.performHealthCheck());
        }
        
        this.startProactiveNotifications();
        
        console.log('🔋 Battery saver disabled');
    }

    showUpdateNotification() {
        if (this.canSendNotification()) {
            this.showNotification(
                "Update Available",
                "Shivani ka naya version available hai. Update karein!"
            );
        }
    }

    showNotification(title, body) {
        if ('Notification' in window && Notification.permission === 'granted') {
            const notification = new Notification(title, {
                body: body,
                icon: '/icons/icon-192.png',
                tag: 'shivani-update'
            });
            
            notification.onclick = () => {
                window.focus();
                notification.close();
            };
            
            // Store last notification time
            localStorage.setItem('lastNotification', Date.now().toString());
        }
    }

    // Emergency features
    sendEmergencyAlert() {
        // In case of emergency (implement as needed)
        this.showNotification(
            "Emergency",
            "Rajesh, kya sab theek hai? Main yahaan hoon!"
        );
    }

    // Cleanup
    cleanup() {
        // Clear all intervals
        this.tasks.forEach(taskId => clearInterval(taskId));
        this.tasks.clear();
        
        if (this.notificationInterval) {
            clearInterval(this.notificationInterval);
        }
        
        this.isActive = false;
        console.log('🛑 Background Service Stopped');
    }
}

// Initialize Background Service
document.addEventListener('DOMContentLoaded', () => {
    // Start after a delay to not interfere with main app
    setTimeout(() => {
        window.backgroundService = new BackgroundService();
    }, 2000);
});

// Export for debugging
window.BackgroundService = BackgroundService;