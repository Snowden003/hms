import { Link, usePage } from '@inertiajs/react';
import {
    IconActivity,
    IconCalendarEvent,
    IconFlask,
    IconHeartbeat,
    IconPill,
} from '@tabler/icons-react';
import { useI18n } from '@/i18n';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    const { name } = usePage().props;
    const { t } = useI18n();
    const resolvedTitle = title ? t(title) : title;
    const resolvedDescription = description ? t(description) : description;

    return (
        <div className="relative grid min-h-svh w-full flex-col items-center justify-center lg:grid-cols-2">
            {/* Decorative sidebar - hidden on small screens */}
            <div className="relative hidden h-full flex-col justify-between overflow-hidden bg-gradient-to-br from-[#EAF7FD] via-[#F8FAFC] to-[#D3EEFA] p-10 text-[#0D4E8A] lg:flex dark:from-[#0B1120] dark:via-[#0F172A] dark:to-[#132C45]">
                {/* Animated gradient orbs */}
                <div className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-[#2EA8DF]/20 blur-3xl" />
                <div className="pointer-events-none absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-[#0D4E8A]/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-[#4FB9EA]/15 blur-3xl" />

                <Link
                    href={home()}
                    className="relative z-10 flex items-center gap-3 text-xl font-bold"
                >
                    <img
                        src="/logo.jpg"
                        alt="Advanced HMS"
                        className="h-12 w-auto rounded-xl object-contain shadow-lg shadow-[#2EA8DF]/15"
                    />
                    <div className="grid">
                        <span className="text-[#0D4E8A] dark:text-[#EAF7FD]">
                            {name}
                        </span>
                        <span className="text-xs font-medium text-[#64748B] dark:text-[#94A3B8]">
                            {t('app.name')}
                        </span>
                    </div>
                </Link>

                <div className="relative z-10 max-w-md">
                    <h2 className="mb-4 text-3xl leading-tight font-bold text-[#0D4E8A] dark:text-white">
                        {t('auth.marketing.headline')}
                    </h2>
                    <p className="mb-8 text-sm leading-relaxed text-[#64748B] dark:text-[#94A3B8]">
                        {t('auth.marketing.description')}
                    </p>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Feature
                            icon={IconCalendarEvent}
                            label={t('nav.reception')}
                            description={t('auth.marketing.reception')}
                        />
                        <Feature
                            icon={IconHeartbeat}
                            label={t('nav.doctor')}
                            description={t('auth.marketing.doctor')}
                        />
                        <Feature
                            icon={IconFlask}
                            label={t('nav.laboratory')}
                            description={t('auth.marketing.laboratory')}
                        />
                        <Feature
                            icon={IconPill}
                            label={t('nav.pharmacy')}
                            description={t('auth.marketing.pharmacy')}
                        />
                    </div>
                </div>

                <div className="relative z-10 flex items-center gap-2 text-sm text-[#64748B] dark:text-[#94A3B8]">
                    <IconActivity className="h-4 w-4 text-[#22C55E]" />
                    <span>{t('auth.marketing.footer')}</span>
                </div>
            </div>

            {/* Form area */}
            <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#EAF7FD]/60 via-white to-[#D3EEFA]/60 p-6 lg:bg-none dark:from-[#0B1120] dark:via-[#0B1120] dark:to-[#132C45]/30">
                <div className="w-full max-w-sm">
                    <div className="flex flex-col gap-8">
                        <div className="flex flex-col items-center gap-4 lg:hidden">
                            <Link
                                href={home()}
                                className="flex flex-col items-center gap-2 font-medium"
                            >
                                <img
                                    src="/logo.jpg"
                                    alt="Advanced HMS"
                                    className="h-16 w-auto rounded-xl object-contain shadow-lg shadow-[#2EA8DF]/15"
                                />
                                <span className="sr-only">{resolvedTitle}</span>
                            </Link>
                        </div>

                        <div className="space-y-2 text-center">
                            <h1 className="text-2xl font-bold text-[#0D4E8A] dark:text-white">
                                {resolvedTitle}
                            </h1>
                            <p className="text-center text-sm text-muted-foreground">
                                {resolvedDescription}
                            </p>
                        </div>

                        <div className="rounded-2xl border border-border/60 bg-card p-6 shadow-card">
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Feature({
    icon: Icon,
    label,
    description,
}: {
    icon: React.ElementType;
    label: string;
    description: string;
}) {
    return (
        <div className="flex items-start gap-3 rounded-2xl border border-white/60 bg-white/70 p-4 shadow-sm backdrop-blur-sm dark:border-[#1E293B]/60 dark:bg-[#111827]/60">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#EAF7FD] to-[#D3EEFA] text-[#2EA8DF] dark:from-[#132C45] dark:to-[#0D4E8A]/40 dark:text-[#4FB9EA]">
                <Icon className="h-5 w-5" />
            </div>
            <div>
                <p className="text-sm font-semibold text-[#0D4E8A] dark:text-[#EAF7FD]">
                    {label}
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                    {description}
                </p>
            </div>
        </div>
    );
}
