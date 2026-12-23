import type { ElementType, ReactNode } from 'react';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { cn } from '@/lib/utils';
import type { BreadcrumbItem } from '@/types';

type PageHeaderProps = {
    title: string;
    description?: string;
    icon?: ElementType;
    breadcrumbs?: BreadcrumbItem[];
    children?: ReactNode;
    className?: string;
    titleClassName?: string;
    descriptionClassName?: string;
};

export function PageHeader({
    title,
    description,
    icon: Icon,
    breadcrumbs = [],
    children,
    className,
    titleClassName,
    descriptionClassName,
}: PageHeaderProps) {
    return (
        <div className={cn('mb-8', className)}>
            {breadcrumbs.length > 1 && (
                <div className="mb-4">
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            )}
            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
                <div className="flex min-w-0 items-start gap-4">
                    {Icon && (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#EAF7FD] to-[#D3EEFA] text-brand-600 shadow-sm dark:from-brand-900/20 dark:to-brand-950/30">
                            <Icon className="h-6 w-6" />
                        </div>
                    )}
                    <div>
                        <h1
                            className={cn(
                                'text-2xl font-bold tracking-tight text-foreground sm:text-3xl',
                                titleClassName,
                            )}
                        >
                            {title}
                        </h1>
                        {description && (
                            <p
                                className={cn(
                                    'mt-1 max-w-2xl text-sm text-muted-foreground',
                                    descriptionClassName,
                                )}
                            >
                                {description}
                            </p>
                        )}
                    </div>
                </div>
                {children && (
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {children}
                    </div>
                )}
            </div>
        </div>
    );
}
