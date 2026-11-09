import { Bell, BellOff, Volume2, VolumeOff, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { PushNotification } from '@/hooks/use-notification-polling';
import { enableNotificationSound, isSoundEnabled, onSoundEnabledChange } from '@/hooks/use-notification-polling';

interface NotificationPanelProps {
    notifications: PushNotification[];
    unreadCount: number;
    onDismiss: (id: string) => void;
    onDismissAll: () => void;
}

function timeAgo(iso: string): string {
    const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);

    if (diff < 60) {
        return `${diff}s ago`;
    }

    if (diff < 3600) {
        return `${Math.floor(diff / 60)}m ago`;
    }

    return `${Math.floor(diff / 3600)}h ago`;
}

export function NotificationPanel({
    notifications,
    unreadCount,
    onDismiss,
    onDismissAll,
}: NotificationPanelProps) {
    const [soundEnabled, setSoundEnabled] = useState(isSoundEnabled);

    useEffect(() => onSoundEnabledChange(setSoundEnabled), []);

    function handleEnableSound() {
        enableNotificationSound();
    }

    return (
        <Card className="transition-shadow duration-300 hover:shadow-lg">
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Bell className="h-5 w-5 text-primary" />
                        <CardTitle>Notifications</CardTitle>
                        {unreadCount > 0 && (
                            <Badge
                                variant="destructive"
                                className="h-5 min-w-5 rounded-full px-1.5 text-xs"
                            >
                                {unreadCount}
                            </Badge>
                        )}
                    </div>
                    {unreadCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onDismissAll}
                            className="text-xs text-muted-foreground"
                        >
                            <BellOff className="mr-1 h-3.5 w-3.5" />
                            Clear all
                        </Button>
                    )}
                </div>
                <div className="flex items-center justify-between">
                    <CardDescription>Real-time system alerts</CardDescription>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleEnableSound}
                        className="h-7 gap-1 text-xs text-muted-foreground"
                        title={soundEnabled ? 'Sound enabled' : 'Click to enable notification sound'}
                    >
                        {soundEnabled ? (
                            <Volume2 className="h-3.5 w-3.5 text-emerald-500" />
                        ) : (
                            <VolumeOff className="h-3.5 w-3.5" />
                        )}
                        {soundEnabled ? 'Sound on' : 'Enable sound'}
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
                {notifications.length === 0 ? (
                    <p className="py-4 text-center text-sm text-muted-foreground">
                        No new notifications
                    </p>
                ) : (
                    <ul className="flex flex-col gap-2">
                        {notifications.map((n) => (
                            <li
                                key={n.id}
                                className="flex items-start justify-between gap-3 rounded-lg border border-border bg-muted/40 px-3 py-2.5"
                            >
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-semibold">
                                        {n.data.title}
                                    </p>
                                    <p className="mt-0.5 text-sm text-muted-foreground">
                                        {n.data.message}
                                    </p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {timeAgo(n.created_at)}
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-6 w-6 shrink-0"
                                    onClick={() => onDismiss(n.id)}
                                >
                                    <X className="h-3.5 w-3.5" />
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}
