// ZenTimer Core Timer Engine
class ZenTimer {
    constructor() {
        // Timer state
        this.state = 'idle'; // idle, running, paused, completed
        this.totalSeconds = 25 * 60;
        this.remainingSeconds = 25 * 60;
        this.interval = null;
        this.currentPreset = 25;
        
        // DOM elements
        this.timeDisplay = document.getElementById('time-display');
        this.timerLabel = document.getElementById('timer-label');
        this.progressRing = document.getElementById('progress-ring');
        this.timerGlow = document.getElementById('timer-glow');
        this.timerContainer = document.getElementById('timer-container');
        this.btnToggle = document.getElementById('btn-toggle');
        this.iconPlay = document.getElementById('icon-play');
        this.iconPause = document.getElementById('icon-pause');
        this.btnToggleText = document.getElementById('btn-toggle-text');
        this.btnReset = document.getElementById('btn-reset');
        this.presetBtns = document.querySelectorAll('.preset-btn');
        
        // Ring circumference (2 * π * r = 2 * π * 45 ≈ 283)
        this.circumference = 283;
        
        // Callbacks for external modules
        this.onTick = null;
        this.onComplete = null;
        this.onStart = null;
        this.onPause = null;
        this.onReset = null;
        this.onPresetChange = null;
        
        this.init();
    }
    
    init() {
        this.btnToggle.addEventListener('click', () => this.toggle());
        this.btnReset.addEventListener('click', () => this.reset());
        
        this.presetBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const minutes = parseInt(btn.dataset.minutes);
                this.setPreset(minutes);
            });
        });
        
        document.getElementById('btn-set-time').addEventListener('click', () => this.applyCustomTime());
        
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        this.render();
    }
    
    handleKeyboard(e) {
        if (e.target.tagName === 'INPUT') return;
        
        switch(e.code) {
            case 'Space':
                e.preventDefault();
                this.toggle();
                break;
            case 'KeyR':
                e.preventDefault();
                this.reset();
                break;
            case 'Digit1':
                this.setPreset(1);
                break;
            case 'Digit2':
                this.setPreset(5);
                break;
            case 'Digit3':
                this.setPreset(10);
                break;
            case 'Digit4':
                this.setPreset(25);
                break;
        }
    }
    
    toggle() {
        if (this.state === 'idle' || this.state === 'paused') {
            this.start();
        } else if (this.state === 'running') {
            this.pause();
        }
    }
    
    start() {
        if (this.remainingSeconds <= 0) {
            this.remainingSeconds = this.totalSeconds;
        }
        
        this.state = 'running';
        this.interval = setInterval(() => this.tick(), 1000);
        
        if (this.onStart) this.onStart(this.totalSeconds - this.remainingSeconds);
        this.render();
    }
    
    pause() {
        this.state = 'paused';
        clearInterval(this.interval);
        this.interval = null;
        
        if (this.onPause) this.onPause(this.totalSeconds - this.remainingSeconds);
        this.render();
    }
    
    reset() {
        this.state = 'idle';
        clearInterval(this.interval);
        this.interval = null;
        this.remainingSeconds = this.totalSeconds;
        
        if (this.onReset) this.onReset();
        this.render();
    }
    
    tick() {
        if (this.remainingSeconds > 0) {
            this.remainingSeconds--;
            
            if (this.onTick) this.onTick(this.remainingSeconds, this.totalSeconds);
            this.render();
        } else {
            this.complete();
        }
    }
    
    complete() {
        this.pause();
        this.state = 'completed';
        this.remainingSeconds = 0;
        
        document.body.classList.add('timer-celebrating');
        document.dispatchEvent(new CustomEvent('timerComplete'));
        
        if (this.onComplete) this.onComplete();
        
        this.render();
        
        setTimeout(() => {
            this.state = 'idle';
            document.body.classList.remove('timer-celebrating');
            this.render();
        }, 3000);
    }
    
    setPreset(minutes) {
        this.pause();
        this.totalSeconds = minutes * 60;
        this.remainingSeconds = this.totalSeconds;
        this.currentPreset = minutes;
        
        this.presetBtns.forEach(btn => {
            const btnMinutes = parseInt(btn.dataset.minutes);
            const isActive = btnMinutes === minutes;
            btn.classList.toggle('ring-2', isActive);
            btn.classList.toggle('ring-primary-500', isActive);
            btn.classList.toggle('ring-offset-2', isActive);
            btn.classList.toggle('dark:ring-offset-slate-950', isActive);
            btn.classList.toggle('bg-primary-50', isActive);
            btn.classList.toggle('dark:bg-primary-950', isActive);
            btn.classList.toggle('text-primary-700', isActive);
            btn.classList.toggle('dark:text-primary-300', isActive);
        });
        
        if (this.onPresetChange) this.onPresetChange(minutes);
        this.render();
    }
    
    applyCustomTime() {
        const minutes = parseInt(document.getElementById('input-minutes').value) || 0;
        const seconds = parseInt(document.getElementById('input-seconds').value) || 0;
        
        if (minutes < 0 || minutes > 180 || seconds < 0 || seconds > 59) {
            alert('Please enter a valid time (0-180 minutes, 0-59 seconds)');
            return;
        }
        
        const totalSeconds = (minutes * 60) + seconds;
        if (totalSeconds <= 0) {
            alert('Please enter a time greater than 0');
            return;
        }
        
        this.pause();
        this.totalSeconds = totalSeconds;
        this.remainingSeconds = totalSeconds;
        this.currentPreset = null;
        
        this.presetBtns.forEach(btn => {
            btn.classList.remove('ring-2', 'ring-primary-500', 'ring-offset-2', 
                'dark:ring-offset-slate-950', 'bg-primary-50', 'dark:bg-primary-950', 
                'text-primary-700', 'dark:text-primary-300');
        });
        
        if (typeof closeTimeModal === 'function') closeTimeModal();
        
        if (this.onPresetChange) this.onPresetChange(null);
        this.render();
    }
    
    parseCustomTime(input) {
        const match = input.match(/^(\d{1,3}):(\d{2})$/);
        if (match) {
            const mins = parseInt(match[1]);
            const secs = parseInt(match[2]);
            if (mins >= 0 && mins <= 180 && secs >= 0 && secs <= 59) {
                return (mins * 60) + secs;
            }
        }
        const seconds = parseInt(input);
        if (!isNaN(seconds) && seconds > 0 && seconds <= 10800) {
            return seconds;
        }
        return null;
    }
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    render() {
        this.timeDisplay.textContent = this.formatTime(this.remainingSeconds);
        
        if (this.state === 'running') {
            this.timerLabel.textContent = 'Focus';
            this.timerLabel.classList.remove('text-accent-500', 'dark:text-accent-400');
        } else if (this.state === 'paused') {
            this.timerLabel.textContent = 'Paused';
            this.timerLabel.classList.add('text-accent-500', 'dark:text-accent-400');
        } else if (this.state === 'completed') {
            this.timerLabel.textContent = 'Complete!';
            this.timerLabel.classList.remove('text-accent-500', 'dark:text-accent-400');
        } else {
            this.timerLabel.textContent = 'Ready';
            this.timerLabel.classList.remove('text-accent-500', 'dark:text-accent-400');
        }
        
        const progress = this.totalSeconds > 0 ? this.remainingSeconds / this.totalSeconds : 0;
        const offset = this.circumference * (1 - progress);
        this.progressRing.style.strokeDashoffset = offset;
        
        if (this.state === 'running') {
            this.timerContainer.classList.add('timer-active');
            this.timerGlow.classList.remove('opacity-0');
            this.timerGlow.classList.add('opacity-100');
        } else {
            this.timerContainer.classList.remove('timer-active');
            this.timerGlow.classList.add('opacity-0');
            this.timerGlow.classList.remove('opacity-100');
        }
        
        if (this.state === 'running') {
            this.iconPlay.classList.add('hidden');
            this.iconPause.classList.remove('hidden');
            this.btnToggleText.textContent = 'Pause';
        } else {
            this.iconPlay.classList.remove('hidden');
            this.iconPause.classList.add('hidden');
            this.btnToggleText.textContent = 'Start';
        }
        
        document.title = this.state === 'running' 
            ? `(${this.formatTime(this.remainingSeconds)}) ZenTimer` 
            : 'ZenTimer - Focus Timer';
    }
}

const timer = new ZenTimer();