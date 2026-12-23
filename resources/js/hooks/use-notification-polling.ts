import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

export interface PushNotification {
    id: string;
    data: {
        title: string;
        message: string;
        visit_id?: number;
        patient_id?: number;
        patient_name?: string;
        service_type?: string;
        lab_test_id?: number;
        prescription_id?: number;
        invoice_id?: number;
        amount?: number;
        medicines?: string;
        test_name?: string;
        total?: number;
    };
    created_at: string;
}

export interface UseNotificationPollingOptions {
    intervalMs?: number;
    onNotification?: (notification: PushNotification) => void;
    enableSound?: boolean;
}

// ── Audio Engine ────────────────────────────────────────────────────────────
const SOUND_KEY = 'notification_sound';

// Sound enabled by default unless explicitly disabled by user (stored as '0')
let soundEnabled =
    typeof window !== 'undefined'
        ? localStorage.getItem(SOUND_KEY) !== '0'
        : true;

let soundUnlocked = false;
let audioContext: AudioContext | null = null;
const soundListeners = new Set<(enabled: boolean) => void>();

function notifySoundListeners(): void {
    for (const cb of soundListeners) {
        cb(soundEnabled);
    }
}

function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') {
        return null;
    }

    if (!audioContext) {
        const AudioCtx =
            window.AudioContext ||
            (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

        if (AudioCtx) {
            audioContext = new AudioCtx();
        }
    }

    return audioContext;
}

function unlockAudio(): void {
    soundUnlocked = true;

    try {
        const ctx = getAudioContext();

        if (ctx && ctx.state === 'suspended') {
            void ctx.resume();
        }
    } catch {
        // Ignore audio context resume errors
    }
}

if (typeof window !== 'undefined') {
    window.addEventListener('click', unlockAudio, { capture: true });
    window.addEventListener('keydown', unlockAudio, { capture: true });
    window.addEventListener('pointerdown', unlockAudio, { capture: true });
    window.addEventListener('touchstart', unlockAudio, { capture: true });
}

// Pleasant dual-tone synthesized chime (D5 -> A5)
function playSynthesizedChime(): void {
    try {
        const ctx = getAudioContext();

        if (!ctx) {
            return;
        }

        if (ctx.state === 'suspended') {
            void ctx.resume();
        }

        const now = ctx.currentTime;

        // Tone 1: 587.33 Hz (D5)
        const osc1 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(587.33, now);
        gain1.gain.setValueAtTime(0.0001, now);
        gain1.gain.exponentialRampToValueAtTime(0.22, now + 0.03);
        gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc1.start(now);
        osc1.stop(now + 0.25);

        // Tone 2: 880.00 Hz (A5)
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(880.0, now + 0.12);
        gain2.gain.setValueAtTime(0.0001, now + 0.12);
        gain2.gain.exponentialRampToValueAtTime(0.28, now + 0.15);
        gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start(now + 0.12);
        osc2.stop(now + 0.48);
    } catch {
        // Fallback catch
    }
}

export function isSoundEnabled(): boolean {
    return soundEnabled;
}

export function onSoundEnabledChange(cb: (enabled: boolean) => void): () => void {
    soundListeners.add(cb);

    return () => {
        soundListeners.delete(cb);
    };
}

export function setNotificationSound(enabled: boolean): void {
    soundEnabled = enabled;

    if (typeof window !== 'undefined') {
        localStorage.setItem(SOUND_KEY, enabled ? '1' : '0');
    }

    notifySoundListeners();

    if (enabled) {
        unlockAudio();
        playNotificationSound();
    }
}

export function toggleNotificationSound(): boolean {
    setNotificationSound(!soundEnabled);

    return soundEnabled;
}

export function enableNotificationSound(): void {
    setNotificationSound(true);
}

export function playNotificationSound(): void {
    if (!soundEnabled) {
        return;
    }

    try {
        const audio = new Audio('/notification.wav');
        audio.volume = 0.7;
        const playPromise = audio.play();

        if (playPromise !== undefined) {
            playPromise
                .then(() => {
                    soundUnlocked = true;
                })
                .catch(() => {
                    playSynthesizedChime();
                });
        }
    } catch {
        playSynthesizedChime();
    }
}

// ── CSRF and API Helpers ───────────────────────────────────────────────────
function getCsrfToken(): string {
    if (typeof document === 'undefined') {
        return '';
    }

    const metaTag = document.querySelector('meta[name="csrf-token"]') as HTMLMetaElement | null;

    if (metaTag?.content) {
        return metaTag.content;
    }

    const match = document.cookie.match(/(^|;)\s*XSRF-TOKEN=([^;]+)/);

    return match ? decodeURIComponent(match[2]) : '';
}

async function markNotificationRead(id: string): Promise<void> {
    try {
        await fetch(`/api/notifications/${id}/mark-read`, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN': getCsrfToken(),
            },
            credentials: 'same-origin',
        });
    } catch {
        // Ignore network errors
    }
}

async function markAllRead(): Promise<void> {
    try {
        await fetch('/api/notifications/mark-all-read', {
            method: 'POST',
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRF-TOKEN': getCsrfToken(),
            },
            credentials: 'same-origin',
        });
    } catch {
        // Ignore network errors
    }
}

// ── Singleton Global Notification Store & Poller ───────────────────────────
let globalNotifications: PushNotification[] = [];
const seenIds = new Set<string>();
let isInitialized = false;
let pollerIntervalId: ReturnType<typeof setInterval> | null = null;
let abortController: AbortController | null = null;

const stateListeners = new Set<() => void>();
const notificationListeners = new Set<(notification: PushNotification) => void>();

function notifyStateListeners(): void {
    for (const listener of stateListeners) {
        listener();
    }
}

async function pollOnce(): Promise<void> {
    abortController?.abort();
    abortController = new AbortController();

    try {
        const response = await fetch('/api/notifications', {
            signal: abortController.signal,
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
            credentials: 'same-origin',
        });

        if (!response.ok) {
            return;
        }

        const data = (await response.json()) as PushNotification[];

        if (!isInitialized) {
            // First run on page load: seed seenIds so we don't spam old notifications
            for (const n of data) {
                seenIds.add(n.id);
            }

            globalNotifications = data;
            isInitialized = true;
            notifyStateListeners();

            return;
        }

        // Subsequent runs: find newly arrived notifications
        const newOnes: PushNotification[] = [];

        for (const n of data) {
            if (!seenIds.has(n.id)) {
                seenIds.add(n.id);
                newOnes.push(n);
            }
        }

        globalNotifications = data;
        notifyStateListeners();

        if (newOnes.length > 0) {
            if (soundEnabled) {
                playNotificationSound();
            }

            for (const n of newOnes) {
                toast(n.data.title, {
                    description: n.data.message,
                    duration: 8000,
                });

                for (const cb of notificationListeners) {
                    try {
                        cb(n);
                    } catch (err) {
                        console.error('Error in notification listener', err);
                    }
                }
            }
        }
    } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
            return;
        }
    }
}

const ACTIVE_TAB_INTERVAL_MS = 2500;
const BACKGROUND_TAB_INTERVAL_MS = 15000;

function startPollingLoop(): void {
    if (pollerIntervalId !== null || typeof window === 'undefined') {
        return;
    }

    const schedule = () => {
        if (pollerIntervalId !== null) {
            clearInterval(pollerIntervalId);
        }

        const interval = document.hidden ? BACKGROUND_TAB_INTERVAL_MS : ACTIVE_TAB_INTERVAL_MS;
        pollerIntervalId = setInterval(() => {
            void pollOnce();
        }, interval);
    };

    const handleVisibility = () => {
        if (!document.hidden) {
            void pollOnce();
        }

        schedule();
    };

    void pollOnce();
    schedule();
    document.addEventListener('visibilitychange', handleVisibility);
}

// ── Hook ───────────────────────────────────────────────────────────────────
export function useNotificationPolling({
    onNotification,
}: UseNotificationPollingOptions = {}): {
    notifications: PushNotification[];
    unreadCount: number;
    soundEnabled: boolean;
    toggleSound: () => boolean;
    dismiss: (id: string) => void;
    dismissAll: () => void;
} {
    const [, setTick] = useState(0);

    useEffect(() => {
        startPollingLoop();

        const onStateChange = () => {
            setTick((t) => t + 1);
        };
        stateListeners.add(onStateChange);

        return () => {
            stateListeners.delete(onStateChange);
        };
    }, []);

    useEffect(() => {
        if (!onNotification) {
            return;
        }

        notificationListeners.add(onNotification);

        return () => {
            notificationListeners.delete(onNotification);
        };
    }, [onNotification]);

    const dismiss = useCallback((id: string) => {
        globalNotifications = globalNotifications.filter((n) => n.id !== id);
        notifyStateListeners();
        void markNotificationRead(id);
    }, []);

    const dismissAll = useCallback(() => {
        globalNotifications = [];
        notifyStateListeners();
        void markAllRead();
    }, []);

    return {
        notifications: globalNotifications,
        unreadCount: globalNotifications.length,
        soundEnabled,
        toggleSound: toggleNotificationSound,
        dismiss,
        dismissAll,
    };
}
