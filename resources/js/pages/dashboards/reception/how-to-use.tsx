import { Head, Link } from '@inertiajs/react';
import {
    IconArrowRight,
    IconBuildingHospital,
    IconBulb,
    IconCalendarEvent,
    IconCheck,
    IconCoin,
    IconCompass,
    IconCreditCard,
    IconFlask,
    IconHelpCircle,
    IconHome,
    IconMail,
    IconMapPin,
    IconPill,
    IconReceipt,
    IconReportMoney,
    IconSparkles,
    IconStethoscope,
    IconTrendingUp,
    IconUsers,
} from '@tabler/icons-react';
import React, { useState } from 'react';

import { PageHeader } from '@/components/ui/page-header';
import { useI18n } from '@/i18n';
import { doctors, reception } from '@/routes/dashboards';
import { index as expenses } from '@/routes/expenses';
import { index as finance } from '@/routes/finance';
import { index as invoices, paymentChecks } from '@/routes/invoices';
import { index as labTests } from '@/routes/lab-tests';
import { index as patients } from '@/routes/patients';
import { index as prescriptions } from '@/routes/prescriptions';
import { index as visits } from '@/routes/visits';

type BadgeVariant = 'primary' | 'success' | 'info' | 'warning' | 'danger' | 'secondary';

interface GuideCard {
    title: string;
    subtitle: string;
    description: string;
    features: string[];
    icon: React.ElementType;
    route: string;
    badge?: { text: string; variant: BadgeVariant };
    screenshot?: string;
}

interface ScreenshotItem {
    src: string;
    caption: string;
    fallbackLabel: string;
    icon: React.ElementType;
    variant: BadgeVariant;
}

type TranslationFn = (key: string) => string;

const variantStyles: Record<BadgeVariant, { badge: string; iconBg: string; text: string }> = {
    primary: {
        badge: 'bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/20 dark:border-sky-500/30 dark:bg-sky-500/20',
        iconBg: 'from-sky-500 to-blue-600 text-white',
        text: 'text-sky-600 dark:text-sky-400',
    },
    success: {
        badge: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20 dark:border-emerald-500/30 dark:bg-emerald-500/20',
        iconBg: 'from-emerald-500 to-teal-600 text-white',
        text: 'text-emerald-600 dark:text-emerald-400',
    },
    warning: {
        badge: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20 dark:border-amber-500/30 dark:bg-amber-500/20',
        iconBg: 'from-amber-500 to-orange-600 text-white',
        text: 'text-amber-600 dark:text-amber-400',
    },
    info: {
        badge: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border-cyan-500/20 dark:border-cyan-500/30 dark:bg-cyan-500/20',
        iconBg: 'from-cyan-500 to-blue-500 text-white',
        text: 'text-cyan-600 dark:text-cyan-400',
    },
    danger: {
        badge: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20 dark:border-rose-500/30 dark:bg-rose-500/20',
        iconBg: 'from-rose-500 to-red-600 text-white',
        text: 'text-rose-600 dark:text-rose-400',
    },
    secondary: {
        badge: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border-indigo-500/20 dark:border-indigo-500/30 dark:bg-indigo-500/20',
        iconBg: 'from-indigo-500 to-purple-600 text-white',
        text: 'text-indigo-600 dark:text-indigo-400',
    },
};

function buildGuideCards(t: TranslationFn): GuideCard[] {
    return [
        {
            title: t('howToUse.guide.card1Title'),
            subtitle: t('howToUse.guide.card1Subtitle'),
            description: t('howToUse.guide.card1Description'),
            features: [
                t('howToUse.guide.card1Feature1'),
                t('howToUse.guide.card1Feature2'),
                t('howToUse.guide.card1Feature3'),
                t('howToUse.guide.card1Feature4'),
            ],
            icon: IconHome,
            route: reception.url(),
            badge: { text: t('howToUse.guide.card1Badge'), variant: 'primary' },
            screenshot: '/screenshots/reception-dashboard.png',
        },
        {
            title: t('howToUse.guide.card2Title'),
            subtitle: t('howToUse.guide.card2Subtitle'),
            description: t('howToUse.guide.card2Description'),
            features: [
                t('howToUse.guide.card2Feature1'),
                t('howToUse.guide.card2Feature2'),
                t('howToUse.guide.card2Feature3'),
                t('howToUse.guide.card2Feature4'),
            ],
            icon: IconUsers,
            route: patients.url(),
            badge: { text: t('howToUse.guide.card2Badge'), variant: 'success' },
            screenshot: '/screenshots/patients.png',
        },
        {
            title: t('howToUse.guide.card3Title'),
            subtitle: t('howToUse.guide.card3Subtitle'),
            description: t('howToUse.guide.card3Description'),
            features: [
                t('howToUse.guide.card3Feature1'),
                t('howToUse.guide.card3Feature2'),
                t('howToUse.guide.card3Feature3'),
                t('howToUse.guide.card3Feature4'),
            ],
            icon: IconCalendarEvent,
            route: visits.url(),
            badge: { text: t('howToUse.guide.card3Badge'), variant: 'success' },
            screenshot: '/screenshots/visits.png',
        },
        {
            title: t('howToUse.guide.card4Title'),
            subtitle: t('howToUse.guide.card4Subtitle'),
            description: t('howToUse.guide.card4Description'),
            features: [
                t('howToUse.guide.card4Feature1'),
                t('howToUse.guide.card4Feature2'),
                t('howToUse.guide.card4Feature3'),
                t('howToUse.guide.card4Feature4'),
            ],
            icon: IconReceipt,
            route: invoices.url(),
            badge: { text: t('howToUse.guide.card4Badge'), variant: 'warning' },
            screenshot: '/screenshots/invoices.png',
        },
        {
            title: t('howToUse.guide.card5Title'),
            subtitle: t('howToUse.guide.card5Subtitle'),
            description: t('howToUse.guide.card5Description'),
            features: [
                t('howToUse.guide.card5Feature1'),
                t('howToUse.guide.card5Feature2'),
                t('howToUse.guide.card5Feature3'),
                t('howToUse.guide.card5Feature4'),
            ],
            icon: IconCreditCard,
            route: paymentChecks.url(),
            badge: { text: t('howToUse.guide.card5Badge'), variant: 'info' },
            screenshot: '/screenshots/payment-checks.png',
        },
        {
            title: t('howToUse.guide.card6Title'),
            subtitle: t('howToUse.guide.card6Subtitle'),
            description: t('howToUse.guide.card6Description'),
            features: [
                t('howToUse.guide.card6Feature1'),
                t('howToUse.guide.card6Feature2'),
                t('howToUse.guide.card6Feature3'),
                t('howToUse.guide.card6Feature4'),
            ],
            icon: IconReportMoney,
            route: finance.url(),
            badge: { text: t('howToUse.guide.card6Badge'), variant: 'secondary' },
            screenshot: '/screenshots/finance.png',
        },
        {
            title: t('howToUse.guide.card7Title'),
            subtitle: t('howToUse.guide.card7Subtitle'),
            description: t('howToUse.guide.card7Description'),
            features: [
                t('howToUse.guide.card7Feature1'),
                t('howToUse.guide.card7Feature2'),
                t('howToUse.guide.card7Feature3'),
                t('howToUse.guide.card7Feature4'),
            ],
            icon: IconCoin,
            route: expenses.url(),
            badge: { text: t('howToUse.guide.card7Badge'), variant: 'secondary' },
            screenshot: '/screenshots/expenses.png',
        },
        {
            title: t('howToUse.guide.card8Title'),
            subtitle: t('howToUse.guide.card8Subtitle'),
            description: t('howToUse.guide.card8Description'),
            features: [
                t('howToUse.guide.card8Feature1'),
                t('howToUse.guide.card8Feature2'),
                t('howToUse.guide.card8Feature3'),
                t('howToUse.guide.card8Feature4'),
            ],
            icon: IconPill,
            route: prescriptions.url(),
            badge: { text: t('howToUse.guide.card8Badge'), variant: 'info' },
            screenshot: '/screenshots/prescriptions.png',
        },
        {
            title: t('howToUse.guide.card9Title'),
            subtitle: t('howToUse.guide.card9Subtitle'),
            description: t('howToUse.guide.card9Description'),
            features: [
                t('howToUse.guide.card9Feature1'),
                t('howToUse.guide.card9Feature2'),
                t('howToUse.guide.card9Feature3'),
                t('howToUse.guide.card9Feature4'),
            ],
            icon: IconFlask,
            route: labTests.url(),
            badge: { text: t('howToUse.guide.card9Badge'), variant: 'info' },
            screenshot: '/screenshots/lab-tests.png',
        },
        {
            title: t('howToUse.guide.card10Title'),
            subtitle: t('howToUse.guide.card10Subtitle'),
            description: t('howToUse.guide.card10Description'),
            features: [
                t('howToUse.guide.card10Feature1'),
                t('howToUse.guide.card10Feature2'),
                t('howToUse.guide.card10Feature3'),
                t('howToUse.guide.card10Feature4'),
            ],
            icon: IconStethoscope,
            route: doctors.url(),
            badge: { text: t('howToUse.guide.card10Badge'), variant: 'primary' },
            screenshot: '/screenshots/doctors.png',
        },
        {
            title: t('howToUse.guide.card11Title'),
            subtitle: t('howToUse.guide.card11Subtitle'),
            description: t('howToUse.guide.card11Description'),
            features: [
                t('howToUse.guide.card11Feature1'),
                t('howToUse.guide.card11Feature2'),
                t('howToUse.guide.card11Feature3'),
                t('howToUse.guide.card11Feature4'),
            ],
            icon: IconBuildingHospital,
            route: '/dashboards/pharmacy-management',
            badge: { text: t('howToUse.guide.card11Badge'), variant: 'primary' },
            screenshot: '/screenshots/pharmacy-management.png',
        },
        {
            title: t('howToUse.guide.card12Title'),
            subtitle: t('howToUse.guide.card12Subtitle'),
            description: t('howToUse.guide.card12Description'),
            features: [
                t('howToUse.guide.card12Feature1'),
                t('howToUse.guide.card12Feature2'),
                t('howToUse.guide.card12Feature3'),
                t('howToUse.guide.card12Feature4'),
            ],
            icon: IconFlask,
            route: '/dashboards/laboratory-management',
            badge: { text: t('howToUse.guide.card12Badge'), variant: 'primary' },
            screenshot: '/screenshots/laboratory-management.png',
        },
    ];
}

function buildScreenshots(cards: GuideCard[]): ScreenshotItem[] {
    return cards
        .filter((card) => card.screenshot !== undefined)
        .map((card) => ({
            src: card.screenshot as string,
            caption: card.title,
            fallbackLabel: `${card.title} screenshot`,
            icon: card.icon,
            variant: card.badge?.variant ?? 'primary',
        }));
}

function buildWorkflowSteps(t: TranslationFn) {
    return [
        { title: t('howToUse.workflow.step1Title'), text: t('howToUse.workflow.step1Text') },
        { title: t('howToUse.workflow.step2Title'), text: t('howToUse.workflow.step2Text') },
        { title: t('howToUse.workflow.step3Title'), text: t('howToUse.workflow.step3Text') },
        { title: t('howToUse.workflow.step4Title'), text: t('howToUse.workflow.step4Text') },
        { title: t('howToUse.workflow.step5Title'), text: t('howToUse.workflow.step5Text') },
        { title: t('howToUse.workflow.step6Title'), text: t('howToUse.workflow.step6Text') },
        { title: t('howToUse.workflow.step7Title'), text: t('howToUse.workflow.step7Text') },
    ];
}

function ScreenshotFrame({
    item,
    placeholderText,
}: {
    item: ScreenshotItem;
    placeholderText: string;
}) {
    const [error, setError] = useState(item.src === '');
    const Icon = item.icon;
    const styles = variantStyles[item.variant];

    return (
        <div className="group/frame relative overflow-hidden rounded-2xl border border-border/60 bg-card/60 backdrop-blur-md shadow-xs transition-all duration-300 hover:shadow-lg dark:border-white/10 dark:bg-slate-900/60">
            {/* Top Mockup Bar */}
            <div className="flex items-center justify-between border-b border-border/40 bg-muted/40 px-3.5 py-2.5 dark:border-white/10 dark:bg-slate-950/60">
                <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                </div>
                <span className="text-[11px] font-medium text-muted-foreground/80 dark:text-slate-400 truncate max-w-[160px]">
                    {item.caption}
                </span>
                <div className="w-10" />
            </div>

            {/* Image or Placeholder Preview */}
            {error || item.src === '' ? (
                <div className="flex flex-col items-center justify-center p-8 min-h-[170px] bg-gradient-to-b from-transparent to-muted/20 dark:to-slate-950/40 text-center">
                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${styles.iconBg} shadow-lg shadow-black/10 dark:shadow-black/40 mb-3 transition-transform duration-300 group-hover/frame:scale-110`}>
                        <Icon className="h-7 w-7 text-white" />
                    </div>
                    <p className="text-xs font-medium text-muted-foreground dark:text-slate-400 max-w-[200px]">
                        {placeholderText}
                    </p>
                </div>
            ) : (
                <div className="relative overflow-hidden aspect-video bg-muted/20 dark:bg-slate-950/50">
                    <img
                        src={item.src}
                        alt={item.fallbackLabel}
                        onError={() => setError(true)}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-500 group-hover/frame:scale-105"
                    />
                </div>
            )}

            {/* Bottom Caption */}
            <div className="border-t border-border/40 bg-card/80 px-4 py-2.5 text-xs font-semibold text-foreground/90 dark:border-white/10 dark:bg-slate-900/90 dark:text-slate-200 truncate flex items-center justify-between">
                <span>{item.caption}</span>
                <span className={`h-2 w-2 rounded-full ${styles.text.replace('text-', 'bg-')}`} />
            </div>
        </div>
    );
}

export default function HowToUsePage() {
    const { t } = useI18n();
    const guideCards = buildGuideCards(t);
    const screenshots = buildScreenshots(guideCards);
    const workflowSteps = buildWorkflowSteps(t);
    const placeholderText = t('howToUse.screenshots.placeholder');

    return (
        <div className="space-y-10 pb-12">
            <Head title={t('howToUse.title')} />

            <PageHeader
                title={t('howToUse.title')}
                description={t('howToUse.description')}
                icon={IconHelpCircle}
                breadcrumbs={[
                    { title: t('nav.reception'), href: reception.url() },
                    { title: t('howToUse.title') },
                ]}
            >
                <Link
                    href={reception.url()}
                    className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-background/80 px-4 py-2.5 text-sm font-semibold text-foreground shadow-xs backdrop-blur-md transition-all hover:bg-accent hover:border-primary/40 active:scale-95 dark:border-white/10 dark:bg-slate-900/60 dark:hover:bg-slate-800"
                >
                    <IconHome className="h-4 w-4 text-primary dark:text-sky-400" />
                    <span>{t('howToUse.hero.backToDashboard')}</span>
                </Link>
            </PageHeader>

            {/* Hero Banner */}
            <section className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-br from-sky-500/10 via-blue-600/5 to-indigo-600/10 p-6 sm:p-10 backdrop-blur-xl shadow-sm dark:border-white/10 dark:from-sky-500/15 dark:via-blue-950/20 dark:to-slate-900/80 dark:shadow-2xl">
                {/* Ambient glow orbs */}
                <div className="pointer-events-none absolute -top-24 -end-24 h-72 w-72 rounded-full bg-gradient-to-br from-sky-400/20 to-blue-600/20 blur-3xl dark:from-sky-500/20 dark:to-indigo-500/20" />
                <div className="pointer-events-none absolute -bottom-24 -start-24 h-72 w-72 rounded-full bg-gradient-to-tr from-emerald-400/15 to-teal-500/15 blur-3xl dark:from-teal-500/15 dark:to-sky-500/15" />

                <div className="relative z-10 max-w-3xl">
                    <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500/40 mb-4 shadow-xs">
                        <span className="h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
                        <span>{t('howToUse.title')}</span>
                    </div>

                    <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-foreground dark:text-white mb-3">
                        {t('howToUse.hero.title')}
                    </h1>
                    <p className="text-sm sm:text-base text-muted-foreground dark:text-slate-300 leading-relaxed mb-6">
                        {t('howToUse.hero.description')}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            href={reception.url()}
                            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-sky-500/25 transition-all duration-200 hover:scale-105 hover:shadow-lg active:scale-95"
                        >
                            <IconHome className="h-4 w-4" />
                            <span>{t('howToUse.hero.backToDashboard')}</span>
                        </Link>
                        <a
                            href="#workflow"
                            className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-background/80 px-4 py-2.5 text-sm font-semibold text-foreground backdrop-blur-md shadow-xs transition-all hover:bg-accent dark:border-white/10 dark:bg-slate-800/80 dark:hover:bg-slate-800"
                        >
                            <IconCompass className="h-4 w-4 text-sky-500" />
                            <span>{t('howToUse.workflow.title')}</span>
                        </a>
                        <a
                            href="#modules"
                            className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-background/80 px-4 py-2.5 text-sm font-semibold text-foreground backdrop-blur-md shadow-xs transition-all hover:bg-accent dark:border-white/10 dark:bg-slate-800/80 dark:hover:bg-slate-800"
                        >
                            <IconSparkles className="h-4 w-4 text-indigo-500" />
                            <span>{t('howToUse.guide.title')}</span>
                        </a>
                    </div>
                </div>
            </section>

            {/* Workflow Section */}
            <section id="workflow" className="scroll-mt-20">
                <div className="mb-6">
                    <div className="flex items-center gap-2.5 mb-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-sky-500/20 dark:text-sky-300 border border-primary/20 dark:border-sky-500/30">
                            <IconTrendingUp className="h-4.5 w-4.5" />
                        </span>
                        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground dark:text-white">
                            {t('howToUse.workflow.title')}
                        </h2>
                    </div>
                    <p className="text-sm text-muted-foreground dark:text-slate-400 max-w-2xl">
                        {t('howToUse.workflow.description')}
                    </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    {/* Steps Stepper */}
                    <div className="lg:col-span-7 rounded-3xl border border-border/60 bg-card/80 p-6 sm:p-8 backdrop-blur-xl shadow-xs dark:border-white/10 dark:bg-slate-900/60 dark:shadow-xl">
                        <div className="relative border-s-2 border-sky-500/20 dark:border-sky-500/20 ms-4 ps-6 space-y-6">
                            {workflowSteps.map((step, index) => (
                                <div key={index} className="relative group">
                                    {/* Step number marker */}
                                    <div className="absolute -start-[2.35rem] top-0 flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white font-bold text-xs shadow-md shadow-sky-500/25 ring-4 ring-card dark:ring-slate-900 transition-transform duration-200 group-hover:scale-110">
                                        {index + 1}
                                    </div>

                                    <div className="rounded-2xl border border-border/60 bg-background/60 p-4 transition-all duration-200 hover:border-primary/40 hover:bg-background/90 dark:border-white/10 dark:bg-slate-800/40 dark:hover:bg-slate-800/80 dark:hover:border-sky-500/30 shadow-xs">
                                        <h3 className="text-base font-bold text-foreground dark:text-white group-hover:text-primary dark:group-hover:text-sky-300 transition-colors">
                                            {step.title}
                                        </h3>
                                        <p className="mt-1 text-sm text-muted-foreground dark:text-slate-300 leading-relaxed">
                                            {step.text}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Tips & Assistance Sidebar */}
                    <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
                        {/* Tip Card */}
                        <div className="rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent p-6 backdrop-blur-xl shadow-xs dark:border-amber-500/30 dark:bg-amber-950/20 dark:shadow-amber-950/10">
                            <div className="flex items-center gap-3 mb-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-300 border border-amber-500/30">
                                    <IconBulb className="h-5 w-5" />
                                </span>
                                <h4 className="text-base font-bold text-amber-900 dark:text-amber-200">
                                    {t('howToUse.workflow.tipTitle')}
                                </h4>
                            </div>
                            <p className="text-sm text-amber-950/80 dark:text-amber-200/80 leading-relaxed">
                                {t('howToUse.workflow.tipText')}
                            </p>
                        </div>

                        {/* Help Card */}
                        <div className="rounded-3xl border border-sky-500/30 bg-gradient-to-br from-sky-500/10 via-blue-500/5 to-transparent p-6 backdrop-blur-xl shadow-xs dark:border-sky-500/30 dark:bg-sky-950/20 dark:shadow-sky-950/10">
                            <div className="flex items-center gap-3 mb-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-600 dark:text-sky-300 border border-sky-500/30">
                                    <IconHelpCircle className="h-5 w-5" />
                                </span>
                                <h4 className="text-base font-bold text-sky-900 dark:text-sky-200">
                                    {t('howToUse.workflow.helpTitle')}
                                </h4>
                            </div>
                            <p className="text-sm text-sky-950/80 dark:text-sky-200/80 leading-relaxed">
                                {t('howToUse.workflow.helpText')}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Guide Cards Section */}
            <section id="modules" className="scroll-mt-20">
                <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2.5 mb-2">
                            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-sky-500/20 dark:text-sky-300 border border-primary/20 dark:border-sky-500/30">
                                <IconSparkles className="h-4.5 w-4.5" />
                            </span>
                            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground dark:text-white">
                                {t('howToUse.guide.title')}
                            </h2>
                        </div>
                        <p className="text-sm text-muted-foreground dark:text-slate-400">
                            {t('howToUse.description')}
                        </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-card/60 px-3.5 py-1 text-xs font-semibold text-muted-foreground dark:border-white/10 dark:text-slate-300 self-start sm:self-auto">
                        <span>{guideCards.length} Modules</span>
                    </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {guideCards.map((card) => {
                        const Icon = card.icon;
                        const badgeStyle = card.badge ? variantStyles[card.badge.variant] : variantStyles.primary;

                        return (
                            <div
                                key={card.title}
                                className="group flex flex-col justify-between rounded-2xl border border-border/60 bg-card/80 overflow-hidden backdrop-blur-xl shadow-xs transition-all duration-300 hover:shadow-xl hover:scale-[1.01] hover:border-primary/40 dark:border-white/10 dark:bg-slate-900/70 dark:hover:border-primary/50 dark:hover:shadow-sky-950/40"
                            >
                                {/* Preview Frame */}
                                <ScreenshotFrame
                                    item={{
                                        src: card.screenshot ?? '',
                                        caption: card.title,
                                        fallbackLabel: `${card.title} screenshot`,
                                        icon: card.icon,
                                        variant: card.badge?.variant ?? 'primary',
                                    }}
                                    placeholderText={placeholderText}
                                />

                                {/* Card Body */}
                                <div className="p-5 flex-1 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-start justify-between gap-3 mb-2">
                                            <div className="flex items-center gap-2.5">
                                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-sky-500/20 dark:text-sky-300 border border-primary/20 dark:border-sky-500/30">
                                                    <Icon className="h-5 w-5" />
                                                </span>
                                                <h3 className="text-base font-bold text-foreground dark:text-white group-hover:text-primary dark:group-hover:text-sky-300 transition-colors">
                                                    {card.title}
                                                </h3>
                                            </div>
                                            {card.badge && (
                                                <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle.badge}`}>
                                                    {card.badge.text}
                                                </span>
                                            )}
                                        </div>

                                        <p className="text-xs font-semibold text-primary dark:text-sky-400 mb-2">
                                            {card.subtitle}
                                        </p>
                                        <p className="text-sm text-muted-foreground dark:text-slate-300 leading-relaxed mb-4">
                                            {card.description}
                                        </p>

                                        <div className="space-y-2 mb-5">
                                            {card.features.map((feature, idx) => (
                                                <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm text-foreground/80 dark:text-slate-300">
                                                    <span className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600 dark:bg-emerald-500/25 dark:text-emerald-400 mt-0.5">
                                                        <IconCheck className="h-3 w-3 stroke-[2.5]" />
                                                    </span>
                                                    <span>{feature}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <Link
                                        href={card.route}
                                        className="inline-flex items-center justify-center gap-2 w-full rounded-xl border border-border/80 bg-muted/40 py-2.5 px-4 text-xs sm:text-sm font-semibold text-foreground transition-all duration-200 hover:border-primary/50 hover:bg-primary/10 hover:text-primary dark:border-white/10 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-sky-500/20 dark:hover:text-sky-300 dark:hover:border-sky-500/40 active:scale-98"
                                    >
                                        <span>{t('howToUse.guide.open')} {card.title}</span>
                                        <IconArrowRight className="h-4 w-4 rtl:rotate-180 transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" />
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Screenshots Gallery Section */}
            <section className="scroll-mt-20">
                <div className="mb-6">
                    <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground dark:text-white mb-2">
                        {t('howToUse.screenshots.title')}
                    </h2>
                    <p className="text-sm text-muted-foreground dark:text-slate-400 max-w-2xl">
                        {t('howToUse.screenshots.description')}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {screenshots.map((item) => (
                        <ScreenshotFrame
                            key={item.src}
                            item={item}
                            placeholderText={placeholderText}
                        />
                    ))}
                </div>
            </section>

            {/* Ready CTA Box */}
            <section className="relative overflow-hidden rounded-3xl border border-border/60 bg-gradient-to-r from-sky-500/10 via-blue-600/5 to-indigo-600/10 dark:from-sky-950/40 dark:via-slate-900/80 dark:to-indigo-950/40 p-6 sm:p-10 backdrop-blur-xl shadow-sm dark:border-white/10 dark:shadow-2xl">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                    <div className="max-w-xl">
                        <h3 className="text-xl sm:text-2xl font-bold text-foreground dark:text-white mb-2">
                            {t('howToUse.footer.readyTitle')}
                        </h3>
                        <p className="text-sm text-muted-foreground dark:text-slate-300 leading-relaxed">
                            {t('howToUse.footer.readyText')}
                        </p>
                    </div>
                    <Link
                        href={reception.url()}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/25 transition-all duration-200 hover:scale-105 hover:shadow-sky-500/40 active:scale-95 shrink-0"
                    >
                        <IconTrendingUp className="h-4.5 w-4.5" />
                        <span>{t('howToUse.footer.goToDashboard')}</span>
                    </Link>
                </div>
            </section>

            {/* Contact Footer */}
            <footer className="text-center text-xs text-muted-foreground dark:text-slate-400 py-6 border-t border-border/40 dark:border-white/10 space-y-1.5">
                <p className="flex items-center justify-center gap-1.5">
                    <IconMapPin className="h-3.5 w-3.5 text-primary/70 dark:text-sky-400" />
                    <span>{t('howToUse.footer.system')}</span>
                </p>
                <p className="flex items-center justify-center gap-1.5">
                    <IconMail className="h-3.5 w-3.5 text-primary/70 dark:text-sky-400" />
                    <span>{t('howToUse.footer.contact')}</span>
                </p>
            </footer>
        </div>
    );
}
