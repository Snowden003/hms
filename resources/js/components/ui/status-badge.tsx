import { useI18n } from '@/i18n';
import { cn } from '@/lib/utils';

type Status =
    | 'pending'
    | 'completed'
    | 'cancelled'
    | 'dispensed'
    | 'paid'
    | 'waiting'
    | 'in-progress'
    | 'active'
    | 'inactive'
    | 'low-stock'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | string;

type StatusBadgeProps = {
    status: Status;
    className?: string;
};

const statusMap: Record<string, string> = {
    pending:
        'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800',
    completed:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800',
    cancelled:
        'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/20 dark:text-rose-300 dark:border-rose-800',
    dispensed:
        'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/20 dark:text-sky-300 dark:border-sky-800',
    sent:
        'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/20 dark:text-sky-300 dark:border-sky-800',
    paid:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800',
    waiting:
        'bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-800',
    'in-progress':
        'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-800',
    active:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800',
    inactive:
        'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    'low-stock':
        'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/20 dark:text-rose-300 dark:border-rose-800',
    emergency:
        'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/20 dark:text-rose-300 dark:border-rose-800',
    success:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800',
    warning:
        'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800',
    danger:
        'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/20 dark:text-rose-300 dark:border-rose-800',
    info:
        'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-900/20 dark:text-sky-300 dark:border-sky-800',
    morning:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-800',
    evening:
        'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-900/20 dark:text-violet-300 dark:border-violet-800',
};

const dotMap: Record<string, string> = {
    pending: 'bg-amber-500',
    completed: 'bg-emerald-500',
    cancelled: 'bg-rose-500',
    dispensed: 'bg-sky-500',
    sent: 'bg-sky-500',
    paid: 'bg-emerald-500',
    waiting: 'bg-orange-500',
    'in-progress': 'bg-blue-500',
    active: 'bg-emerald-500',
    inactive: 'bg-slate-400',
    'low-stock': 'bg-rose-500',
    emergency: 'bg-rose-500',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    danger: 'bg-rose-500',
    info: 'bg-sky-500',
    morning: 'bg-emerald-500',
    evening: 'bg-violet-500',
};

const statusKeyMap: Record<string, string> = {
    waiting: 'statuses.waiting',
    'in-progress': 'statuses.in_progress',
    inprogress: 'statuses.in_progress',
    completed: 'statuses.completed',
    cancelled: 'statuses.cancelled',
    paid: 'statuses.paid',
    pending: 'statuses.pending',
    partial: 'statuses.partial',
    dispensed: 'statuses.dispensed',
    sent: 'statuses.sent',
    active: 'statuses.active',
    inactive: 'statuses.inactive',
    'low-stock': 'statuses.low_stock',
    emergency: 'statuses.emergency',
    morning: 'statuses.morning',
    evening: 'statuses.evening',
};

function normalizeStatus(status: Status): string {
    return status.toString().toLowerCase().replace(/_/g, '-');
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
    const { t } = useI18n();
    const normalized = normalizeStatus(status);
    const style = statusMap[normalized] ?? statusMap.info;
    const dot = dotMap[normalized] ?? dotMap.info;

    const labelKey = statusKeyMap[normalized];
    const displayLabel = labelKey ? t(labelKey) : status.toString();

    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide',
                style,
                className,
            )}
        >
            <span className={cn('h-1.5 w-1.5 rounded-full', dot)} />
            {displayLabel}
        </span>
    );
}
