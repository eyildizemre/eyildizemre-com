// The notice that explains focus mode: shown on a first visit and again about
// once a month, until it is acknowledged ("Tamam", or using focus mode).

const KEY = "focus-notice";
const ACKNOWLEDGED = "ok";
const MONTH = 30 * 24 * 60 * 60 * 1000;

// `stored` is ACKNOWLEDGED, the time the notice last showed, or null
export function noticeDue(stored: string | null, now: number): boolean {
    if (stored === ACKNOWLEDGED) return false;
    return stored === null || !(now - Number(stored) < MONTH);
}

export function shouldShowNotice(): boolean {
    try {
        return noticeDue(localStorage.getItem(KEY), Date.now());
    } catch (err) {
        console.warn("shouldShowNotice: not read", err);
        return false;
    }
}

// Showing the notice starts its month over
export function markNoticeShown() {
    try {
        localStorage.setItem(KEY, String(Date.now()));
    } catch (err) {
        console.warn("markNoticeShown: couldn't write", err);
    }
}

export function acknowledgeNotice() {
    try {
        localStorage.setItem(KEY, ACKNOWLEDGED);
    } catch (err) {
        console.warn("acknowledgeNotice: couldn't write", err);
    }
}
