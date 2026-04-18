// API Client for ZenTimer
const API_BASE = '/api';

/**
 * Formats seconds into MM:SS string
 */
function formatDuration(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Formats ISO date string to localized display string
 */
function formatDate(isoString) {
    const date = new Date(isoString);
    return new Intl.DateTimeFormat('default', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    }).format(date);
}

/**
 * Create a new session
 * @param {number} duration - Duration in seconds
 * @returns {Promise<Object>} Created session data
 */
export async function createSession(duration) {
    try {
        const res = await fetch(`${API_BASE}/sessions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ duration_seconds: duration })
        });

        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || 'Failed to create session');
        }

        const json = await res.json();
        return json.data;
    } catch (err) {
        console.error('[API] createSession error:', err);
        throw err;
    }
}

/**
 * Fetch session history with pagination
 * @param {number} page - Page number (default: 1)
 * @param {number} limit - Items per page (default: 50)
 * @returns {Promise<{sessions: Array, meta: Object}>}
 */
export async function getSessionHistory(page = 1, limit = 50) {
    try {
        const res = await fetch(`${API_BASE}/sessions?page=${page}&limit=${limit}`);

        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || 'Failed to fetch session history');
        }

        const json = await res.json();
        
        // Format data for display
        const formattedSessions = json.data.map(session => ({
            ...session,
            formattedDuration: formatDuration(session.duration_seconds),
            formattedStartedAt: formatDate(session.started_at),
            is_completed: Boolean(session.is_completed)
        }));

        return {
            sessions: formattedSessions,
            meta: json.meta
        };
    } catch (err) {
        console.error('[API] getSessionHistory error:', err);
        throw err;
    }
}

/**
 * Fetch session statistics
 * @returns {Promise<Object>}
 */
export async function getSessionStats() {
    try {
        const res = await fetch(`${API_BASE}/sessions/stats`);

        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || 'Failed to fetch statistics');
        }

        const json = await res.json();
        return json.data;
    } catch (err) {
        console.error('[API] getSessionStats error:', err);
        throw err;
    }
}

/**
 * Update a session (e.g., mark as completed)
 * @param {number} id - Session ID
 * @param {boolean} isCompleted - Completion status
 * @returns {Promise<Object>}
 */
export async function updateSession(id, isCompleted) {
    try {
        const res = await fetch(`${API_BASE}/sessions/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ is_completed: isCompleted })
        });

        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || 'Failed to update session');
        }

        const json = await res.json();
        return json.data;
    } catch (err) {
        console.error('[API] updateSession error:', err);
        throw err;
    }
}

/**
 * Clear all session history
 * @returns {Promise<boolean>}
 */
export async function clearHistory() {
    try {
        const res = await fetch(`${API_BASE}/sessions`, {
            method: 'DELETE'
        });

        if (!res.ok) {
            const errData = await res.json();
            throw new Error(errData.error || 'Failed to clear history');
        }

        return true;
    } catch (err) {
        console.error('[API] clearHistory error:', err);
        throw err;
    }
}