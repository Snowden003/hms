import type { ElementType, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type StatCardProps = {
    title: string;
    value: string | number;
    description?: ReactNode;
    icon: ElementType;
    trend?: { value: string; positive?: boolean };
    variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
    className?: string;
    action?: ReactNode;
};

const variantStyles = {
    default: 'bg-card text-card-foreground',
    primary: 'bg-gradient-to-br from-[#2EA8DF] to-[#0D4E8A] text-white',
    success: 'bg-gradient-to-br from-[#22C55E] to-[#15803D] text-white',
    warning: 'bg-gradient-to-br from-[#F59E0B] to-[#B45309] text-white',
    danger: 'bg-gradient-to-br from-[#EF4444] to-[#B91C1C] text-white',
    info: 'bg-gradient-to-br from-[#06B6D4] to-[#0E7490] text-white',
};

const iconVariantStyles = {
    default: 'bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-300',
    primary: 'bg-white/20 text-white',
    success: 'bg-white/20 text-white',
    warning: 'bg-white/20 text-white',
    danger: 'bg-white/20 text-white',
    info: 'bg-white/20 text-white',
};

export function StatCard({
    title,
    value,
    description,
    icon: Icon,
    trend,
    variant = 'default',
    className,
    action,
}: StatCardProps) {
    const isColored = variant !== 'default';

    return (
        <div
            className={cn(
                'relative overflow-hidden rounded-2xl border border-border/60 p-6 shadow-card transition-all duration-300 hover:shadow-card-hover',
                variantStyles[variant],
                className,
            )}
        >
            <div className="flex items-start justify-between">
                <div className="space-y-3">
                    <p
                        className={cn(
                            'text-sm font-medium',
                            isColored
                                ? 'text-white/80'
                                : 'text-muted-foreground',
                        )}
                    >
                        {title}
                    </p>
                    <p className="text-3xl font-bold tracking-tight">
                        {value}
                    </p>
                    {(description || trend) && (
                        <div className="flex items-center gap-2 text-xs">
                            {trend && (
                                <span
                                    className={cn(
                                        'rounded-full px-2 py-0.5 font-medium',
                                        trend.positive
                                            ? isColored
                                                ? 'bg-white/20 text-white'
                                                : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300'
                                            : isColored
                                              ? 'bg-white/20 text-white'
                                              : 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300',
                                    )}
                                >
                                    {trend.positive ? '↑' : '↓'} {trend.value}
                                </span>
                            )}
                            {description && (
                                <span
                                    className={cn(
                                        isColored
                                            ? 'text-white/70'
                                            : 'text-muted-foreground',
                                    )}
                                >
                                    {description}
                                </span>
                            )}
                        </div>
                    )}
                </div>
                <div
                    className={cn(
                        'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl',
                        iconVariantStyles[variant],
                    )}
                >
                    <Icon className="h-6 w-6" />
                </div>
            </div>
            {action && (
                <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4">
                    {action}
                </div>
            )}
        </div>
    );
}
