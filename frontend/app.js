// ZenTimer Main App Controller
import { createSession, getSessionStats, updateSession } from './api.js';

// Audio context for completion chime
let audioCtx = null;
let currentSessionId = null;

let stats = {
    sessions_today: 0,
    sessions_total: 0,
    focus_minutes_today: 0,
    current_streak: 0
};

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioCtx;
}

function playCompletionChime() {
    try {
        const ctx = initAudio();
        const now = ctx.currentTime;
        
        // Primary chime (C5)
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.frequency.setValueAtTime(523.25, now);
        osc1.type = 'sine';
        gain1.gain.setValueAtTime(0, now);
        gain1.gain.linearRampToValueAtTime(0.3, now + 0.05);
        gain1.gain.exponentialRampToValueAtTime(0.01, now + 1.5);
        osc1.start(now);
        osc1.stop(now + 1.5);
        
        // Harmony (E5)
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.frequency.setValueAtTime(659.25, now + 0.1);
        osc2.type = 'sine';
        gain2.gain.setValueAtTime(0, now + 0.1);
        gain2.gain.linearRampToValueAtTime(0.2, now + 0.15);
        gain2.gain.exponentialRampToValueAtTime(0.01, now + 1.2);
        osc2.start(now + 0.1);
        osc2.stop(now + 1.2);
    } catch (err) {
        console.error('[Audio] Chime error:', err);
    }
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-msg');
    const iconSuccess = document.getElementById('toast-icon-success');
    const iconError = document.getElementById('toast-icon-error');
    
    if (!toast || !toastMsg) return;
    
    toastMsg.textContent = message;
    iconSuccess.classList.toggle('hidden', type !== 'success' && type !== 'info');
    iconError.classList.toggle('hidden', type !== 'error');
    
    toast.classList.remove('hidden');
    
    setTimeout(() => toast.classList.add('hidden'), 3000);
}

function updateStatsDisplay() {
    const todayEl = document.getElementById('sessions-today');
    const totalEl = document.getElementById('sessions-total');
    const focusEl = document.getElementById('focus-time-today');
    const streakEl = document.getElementById('streak-display');
    
    if (todayEl) todayEl.textContent = stats.sessions_today;
    if (totalEl) totalEl.textContent = stats.sessions_total;
    
    const hours = Math.floor(stats.focus_minutes_today / 60);
    const mins = stats.focus_minutes_today % 60;
    const focusText = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    if (focusEl) focusEl.textContent = focusText;
    
    if (streakEl) {
        streakEl.textContent = stats.current_streak > 0 
            ? `🔥 ${stats.current_streak} day streak` 
            : '🔥 0 day streak';
    }
}

async function loadStats() {
    try {
        const data = await getSessionStats();
        stats = {
            sessions_today: data.sessions_today || 0,
            sessions_total: data.sessions_total || 0,
            focus_minutes_today: Math.floor((data.focus_seconds_today || 0) / 60),
            current_streak: data.current_streak || 0
        };
        updateStatsDisplay();
    } catch (err) {
        console.error('[App] Stats load failed:', err);
    }
}

function handleTimerStart() {
    createSession(timer.totalSeconds)
        .then(session => {
            currentSessionId = session.id;
        })
        .catch(err => {
            console.error('[App] Session create failed:', err);
            showToast('Failed to start session', 'error');
        });
}

function handleTimerComplete() {
    if (currentSessionId) {
        updateSession(currentSessionId, true)
            .then(() => {
                currentSessionId = null;
                loadStats();
                showToast('Focus session complete! 🎉', 'success');
            })
            .catch(err => {
                console.error('[App] Session update failed:', err);
                showToast('Session complete', 'info');
            });
    }
    playCompletionChime();
}

function handleTimerReset() {
    if (currentSessionId) {
        updateSession(currentSessionId, false)
            .then(() => {
                currentSessionId = null;
            })
            .catch(err => console.error('[App] Session reset failed:', err));
    }
}

function initApp() {
    timer.onStart = handleTimerStart;
    timer.onComplete = handleTimerComplete;
    timer.onReset = handleTimerReset;
    
    loadStats();
    
    document.addEventListener('click', () => initAudio(), { once: true });
    
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') loadStats();
    });
    
    console.log('[App] ZenTimer initialized');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

window.app = { loadStats, playCompletionChime, showToast };