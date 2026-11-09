import type { InertiaLinkProps } from '@inertiajs/react';
import { clsx } from 'clsx';
import type { ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function toUrl(url: NonNullable<InertiaLinkProps['href']>): string {
    return typeof url === 'string' ? url : url.url;
}

export function formatCurrency(
    amount: number | string | null | undefined,
): string {
    if (amount === null || amount === undefined) {
        return 'AFN 0';
    }

    const value = typeof amount === 'string' ? parseFloat(amount) : amount;

    if (isNaN(value)) {
        return 'AFN 0';
    }

    return `AFN ${Math.round(value).toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    })}`;
}
