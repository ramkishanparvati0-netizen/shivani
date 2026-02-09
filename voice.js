// Voice Recognition Module
class VoiceAssistant {
    constructor() {
        this.recognition = null;
        this.synthesis = window.speechSynthesis;
        this.isListening = false;
        this.isSpeaking = false;
        this.wakeWord = 'hey shivani';
        this.userName = 'Rajesh';
        
        this.init();
    }

    init() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            
            this.recognition.lang = 'hi-IN'; // Hindi India
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.maxAlternatives = 1;
            
            this.setupEventListeners();
        } else {
            console.error('Speech recognition not supported');
        }
    }

    setupEventListeners() {
        this.recognition.onstart = () => {
            this.isListening = true;
            this.updateUI('listening');
            this.playSound('wake');
        };

        this.recognition.onresult = (event) => {
            const transcript = event.results[event.results.length - 1][0].transcript.toLowerCase();
            
            if (this.isWakeWord(transcript)) {
                this.processWakeWord();
                return;
            }
            
            if (this.isListeningForCommand) {
                this.processCommand(transcript);
            }
        };

        this.recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
        };

        this.recognition.onend = () => {
            this.isListening = false;
            this.updateUI('idle');
            
            // Restart listening if always-listen is enabled
            if (localStorage.getItem('alwaysListen') === 'true') {
                setTimeout(() => this.startListening(), 500);
            }
        };
    }

    isWakeWord(transcript) {
        return transcript.includes(this.wakeWord);
    }

    processWakeWord() {
        this.playSound('response');
        this.speak(`Haan Rajesh, main yahaan hoon. Boliye?`);
        this.isListeningForCommand = true;
    }

    processCommand(transcript) {
        console.log('Command:', transcript);
        this.addMessage(transcript, 'user');
        
        // Process through command handler
        const response = commandHandler.process(transcript);
        this.speak(response);
        
        this.isListeningForCommand = false;
    }

    speak(text) {
        if (this.isSpeaking) return;
        
        this.isSpeaking = true;
        
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'hi-IN';
        utterance.rate = 1.0;
        utterance.pitch = 1.2;
        utterance.volume = 1;
        
        // Try to find a female voice
        const voices = this.synthesis.getVoices();
        const hindiVoice = voices.find(voice => 
            voice.lang === 'hi-IN' || voice.lang.startsWith('hi')
        );
        
        if (hindiVoice) {
            utterance.voice = hindiVoice;
        }
        
        utterance.onend = () => {
            this.isSpeaking = false;
            this.addMessage(text, 'shivani');
        };
        
        this.synthesis.speak(utterance);
    }

    startListening() {
        if (!this.isListening && this.recognition) {
            try {
                this.recognition.start();
            } catch (error) {
                console.error('Failed to start recognition:', error);
            }
        }
    }

    stopListening() {
        if (this.isListening && this.recognition) {
            this.recognition.stop();
        }
    }

    playSound(type) {
        const audio = document.getElementById(`${type}-sound`);
        if (audio) {
            audio.currentTime = 0;
            audio.play().catch(e => console.log('Audio play failed:', e));
        }
    }

    updateUI(status) {
        const micIcon = document.getElementById('mic-icon');
        const statusText = document.getElementById('status-text');
        
        switch(status) {
            case 'listening':
                micIcon.textContent = '🔴';
                statusText.textContent = 'Listening...';
                break;
            case 'processing':
                micIcon.textContent = '🟡';
                statusText.textContent = 'Processing...';
                break;
            default:
                micIcon.textContent = '🎤';
                statusText.textContent = 'Listening for "Hey Shivani"...';
        }
    }

    addMessage(text, sender) {
        const conversation = document.getElementById('conversation');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;
        
        const bubble = document.createElement('div');
        bubble.className = 'bubble';
        bubble.textContent = text;
        
        messageDiv.appendChild(bubble);
        conversation.appendChild(messageDiv);
        
        // Scroll to bottom
        conversation.scrollTop = conversation.scrollHeight;
    }
}

// Initialize Voice Assistant
const voiceAssistant = new VoiceAssistant();

// Export for other modules
window.voiceAssistant = voiceAssistant;