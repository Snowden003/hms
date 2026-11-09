import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function DataTable({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'overflow-hidden rounded-2xl border border-border/60 bg-card shadow-card',
                className,
            )}
        >
            <div className="overflow-x-auto">
                <table className="w-full caption-bottom text-sm">
                    {children}
                </table>
            </div>
        </div>
    );
}

export function DataTableHeader({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <thead
            className={cn(
                'sticky top-0 z-10 border-b border-border/60 bg-muted/60 text-left text-xs font-semibold uppercase tracking-wide text-muted-foreground backdrop-blur-sm',
                className,
            )}
        >
            {children}
        </thead>
    );
}

export function DataTableBody({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <tbody className={cn('divide-y divide-border/50', className)}>
            {children}
        </tbody>
    );
}

export function DataTableRow({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <tr
            className={cn(
                'transition-colors hover:bg-muted/40 data-[state=selected]:bg-muted',
                className,
            )}
        >
            {children}
        </tr>
    );
}

export function DataTableHead({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <th
            className={cn(
                'px-4 py-3.5 font-semibold whitespace-nowrap [&:has([role=checkbox])]:pr-0',
                className,
            )}
        >
            {children}
        </th>
    );
}

export function DataTableCell({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <td
            className={cn(
                'px-4 py-3.5 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0',
                className,
            )}
        >
            {children}
        </td>
    );
}
