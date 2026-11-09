import type { ElementType, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Button } from './button';

type EmptyStateProps = {
    icon: ElementType;
    title: string;
    description?: string;
    action?: { label: string; href?: string; onClick?: () => void };
    className?: string;
    children?: ReactNode;
};

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
    children,
}: EmptyStateProps) {
    return (
        <div
            className={cn(
                'flex flex-col items-center justify-center rounded-2xl border border-dashed border-border/80 bg-card/50 px-6 py-16 text-center shadow-sm',
                className,
            )}
        >
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EAF7FD] to-[#D3EEFA] text-brand-600 shadow-inner dark:from-brand-900/20 dark:to-brand-950/30">
                <Icon className="h-10 w-10" />
            </div>
            <h3 className="mt-6 text-lg font-semibold text-foreground">
                {title}
            </h3>
            {description && (
                <p className="mt-2 max-w-xs text-sm text-muted-foreground">
                    {description}
                </p>
            )}
            {action && (
                <div className="mt-6">
                    {action.href ? (
                        <Button asChild>
                            <a href={action.href}>{action.label}</a>
                        </Button>
                    ) : (
                        <Button onClick={action.onClick}>
                            {action.label}
                        </Button>
                    )}
                </div>
            )}
            {children}
        </div>
    );
}
