import { Head } from '@inertiajs/react';
import { IconBell } from '@tabler/icons-react';
import { useCallback } from 'react';

import { NotificationPanel } from '@/components/notification-panel';
import { PageHeader } from '@/components/ui/page-header';
import { useNotificationPolling } from '@/hooks/use-notification-polling';

export default function NotificationsPage() {
    const handleNotification = useCallback(() => {
        // notification sound already played by the hook
    }, []);

    const { notifications, unreadCount, dismiss, dismissAll } =
        useNotificationPolling({
            intervalMs: 10000,
            onNotification: handleNotification,
        });

    return (
        <>
            <Head title="Notifications" />

            <PageHeader
                title="Notifications"
                description="Real-time alerts from Reception"
                icon={IconBell}
            />

            <NotificationPanel
                notifications={notifications}
                unreadCount={unreadCount}
                onDismiss={dismiss}
                onDismissAll={dismissAll}
            />
        </>
    );
}

NotificationsPage.layout = {
    breadcrumbs: [
        {
            title: 'Notifications',
        },
    ],
};
