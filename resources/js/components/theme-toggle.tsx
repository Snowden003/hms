import { IconMoon, IconSun } from '@tabler/icons-react';
import { useSyncExternalStore } from 'react';

import { Button } from '@/components/ui/button';
import { useAppearance } from '@/hooks/use-appearance';

const noOpSubscribe = () => () => {};

export function ThemeToggle() {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const mounted = useSyncExternalStore(
        noOpSubscribe,
        () => true,
        () => false,
    );

    const toggleTheme = () => {
        updateAppearance(resolvedAppearance === 'dark' ? 'light' : 'dark');
    };

    return (
        <Button
            variant="outline"
            size="icon"
            onClick={toggleTheme}
            className="h-9 w-9 rounded-xl border-border/60 bg-card shadow-sm"
            aria-label="Toggle theme"
            suppressHydrationWarning
        >
            {mounted && resolvedAppearance === 'dark' ? (
                <IconSun className="h-4.5 w-4.5 text-amber-500" />
            ) : (
                <IconMoon className="h-4.5 w-4.5 text-primary" />
            )}
        </Button>
    );
}
