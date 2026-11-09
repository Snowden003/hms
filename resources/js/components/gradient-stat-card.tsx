import type { LucideIcon } from 'lucide-react';

import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { cn } from '@/lib/utils';

type GradientStatCardProps = {
    title: string;
    value: string;
    trend: string;
    icon: LucideIcon;
    iconColor?: string;
    from?: string;
    to?: string;
    className?: string;
};

export function GradientStatCard({
    title,
    value,
    trend,
    icon: Icon,
    iconColor = 'text-white/90',
    from = 'from-blue-500',
    to = 'to-blue-600',
    className,
}: GradientStatCardProps) {
    return (
        <Card
            className={cn(
                'overflow-hidden border-0 bg-gradient-to-br text-white shadow-md transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-xl dark:shadow-black/20',
                from,
                to,
                className,
            )}
        >
            <CardHeader className="pb-2">
                <CardDescription className="text-blue-100">
                    {title}
                </CardDescription>
                <CardTitle className="text-3xl text-white">{value}</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex items-center text-sm text-blue-50">
                    <Icon className={cn('mr-1.5 h-4 w-4', iconColor)} />
                    {trend}
                </div>
            </CardContent>
        </Card>
    );
}
