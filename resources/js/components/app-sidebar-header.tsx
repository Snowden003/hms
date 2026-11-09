import { usePage } from '@inertiajs/react';
import { IconBell, IconVolume, IconVolumeOff } from '@tabler/icons-react';
import { useEffect, useState } from 'react';

import { Breadcrumbs } from '@/components/breadcrumbs';
import { LanguageSwitcher } from '@/components/language-switcher';
import { NotificationPanel } from '@/components/notification-panel';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { useInitials } from '@/hooks/use-initials';
import {
    isSoundEnabled,
    onSoundEnabledChange,
    toggleNotificationSound,
    useNotificationPolling,
} from '@/hooks/use-notification-polling';
import { useI18n } from '@/i18n';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { ThemeToggle } from './theme-toggle';
import { UserMenuContent } from './user-menu-content';

export function AppSidebarHeader({
    breadcrumbs = [],
}: {
    breadcrumbs?: BreadcrumbItemType[];
}) {
    const { auth } = usePage().props;
    const { t } = useI18n();
    const getInitials = useInitials();
    const [soundEnabled, setSoundEnabled] = useState(isSoundEnabled);
    const { notifications, unreadCount, dismiss, dismissAll } = useNotificationPolling();

    useEffect(() => onSoundEnabledChange(setSoundEnabled), []);

    function handleSoundToggle() {
        toggleNotificationSound();
    }

    return (
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/20 dark:border-white/10 bg-background/70 px-4 backdrop-blur-2xl shadow-[0_4px_20px_rgba(0,0,0,0.03)] transition-[width,height] ease-linear md:px-6">
            <div className="flex min-w-0 flex-1 items-center gap-3">
                <SidebarTrigger className="-ms-1 h-9 w-9 rounded-xl border border-white/40 dark:border-white/10 bg-card/80 backdrop-blur-md shadow-xs hover:bg-accent hover:scale-105 transition-all" />
                <div className="hidden min-w-0 sm:block">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="outline"
                            size="icon"
                            className="relative h-9 w-9 rounded-xl border-white/40 dark:border-white/10 bg-card/80 backdrop-blur-md shadow-xs hover:bg-accent hover:scale-105 transition-all"
                        >
                            <IconBell className="h-4.5 w-4.5 text-muted-foreground" />
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-500 px-1 text-[10px] font-medium text-white">
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </span>
                            )}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-80 p-0"
                        align="end"
                    >
                        <NotificationPanel
                            notifications={notifications}
                            unreadCount={unreadCount}
                            onDismiss={dismiss}
                            onDismissAll={dismissAll}
                        />
                    </DropdownMenuContent>
                </DropdownMenu>

                <Button
                    variant="outline"
                    size="icon"
                    className="relative h-9 w-9 rounded-xl border-white/40 dark:border-white/10 bg-card/80 backdrop-blur-md shadow-xs hover:bg-accent hover:scale-105 transition-all"
                    onClick={handleSoundToggle}
                    title={soundEnabled ? t('nav.disableSound') : t('nav.enableSound')}
                    aria-label={soundEnabled ? t('nav.disableSound') : t('nav.enableSound')}
                >
                    {soundEnabled ? (
                        <IconVolume className="h-4.5 w-4.5 text-emerald-500 transition-transform duration-200" />
                    ) : (
                        <IconVolumeOff className="h-4.5 w-4.5 text-muted-foreground transition-transform duration-200" />
                    )}
                </Button>

                <LanguageSwitcher className="rounded-xl border border-border/60 bg-card shadow-sm hover:bg-accent" />

                <ThemeToggle />

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            className="h-9 w-9 rounded-full p-0"
                        >
                            <Avatar className="h-9 w-9 rounded-full border border-border/60">
                                <AvatarImage
                                    src={auth.user?.avatar}
                                    alt={auth.user?.name}
                                />
                                <AvatarFallback className="bg-gradient-to-br from-brand-100 to-brand-200 text-xs font-semibold text-brand-800 dark:from-brand-800 dark:to-brand-900 dark:text-brand-100">
                                    {getInitials(auth.user?.name ?? '')}
                                </AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        className="w-56 rounded-xl"
                        align="end"
                    >
                        {auth.user && <UserMenuContent user={auth.user} />}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    );
}
