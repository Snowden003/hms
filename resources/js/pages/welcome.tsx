import { Head, Link, usePage } from '@inertiajs/react';
import { FlaskConical, Pill, Stethoscope, UserCheck } from 'lucide-react';

import { ThemeToggle } from '@/components/theme-toggle';
import { dashboard, login } from '@/routes';
import { doctor, laboratory, pharmacy, reception } from '@/routes/dashboards';

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Welcome" />
            <div className="flex min-h-screen flex-col items-center bg-gradient-to-br from-blue-50 via-white to-blue-100 p-6 text-[#1b1b18] lg:justify-center lg:p-8 dark:from-slate-950 dark:via-slate-900 dark:to-blue-950">
                <header className="mb-6 w-full max-w-[335px] text-sm not-has-[nav]:hidden lg:max-w-4xl">
                    <nav className="flex items-center justify-end gap-2">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="inline-block rounded-sm border border-[#19140035] px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#1915014a] dark:border-[#3E3E3A] dark:text-[#EDEDEC] dark:hover:border-[#62605b]"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <Link
                                href={login()}
                                className="inline-block rounded-sm border border-transparent px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#19140035] dark:text-[#EDEDEC] dark:hover:border-[#3E3E3A]"
                            >
                                Log in
                            </Link>
                        )}
                        <ThemeToggle />
                    </nav>
                </header>
                <div className="flex w-full items-center justify-center opacity-100 transition-opacity duration-750 lg:grow starting:opacity-0">
                    <main className="flex w-full max-w-[335px] flex-col-reverse lg:max-w-4xl lg:flex-row">
                        <div className="flex-1 rounded-br-lg rounded-bl-lg bg-white p-6 pb-12 text-[13px] leading-[20px] shadow-[inset_0px_0px_0px_1px_rgba(26,26,0,0.16)] lg:rounded-tl-lg lg:rounded-br-none lg:p-20 dark:bg-[#161615] dark:text-[#EDEDEC] dark:shadow-[inset_0px_0px_0px_1px_#fffaed2d]">
                            <h1 className="mb-2 text-2xl font-semibold text-blue-700 dark:text-blue-400">
                                Hospital Management System
                            </h1>
                            <p className="mb-4 text-[#706f6c] dark:text-[#A1A09A]">
                                Streamline reception, clinical, laboratory, and
                                pharmacy operations in one place.
                            </p>
                            <ul className="mb-4 flex flex-col gap-2 lg:mb-6">
                                <li className="flex items-center gap-3 text-[#706f6c] dark:text-[#A1A09A]">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                                        <UserCheck className="h-3.5 w-3.5" />
                                    </span>
                                    Reception & appointment scheduling
                                </li>
                                <li className="flex items-center gap-3 text-[#706f6c] dark:text-[#A1A09A]">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400">
                                        <Stethoscope className="h-3.5 w-3.5" />
                                    </span>
                                    Doctor consultations & prescriptions
                                </li>
                                <li className="flex items-center gap-3 text-[#706f6c] dark:text-[#A1A09A]">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
                                        <FlaskConical className="h-3.5 w-3.5" />
                                    </span>
                                    Laboratory tests & results
                                </li>
                                <li className="flex items-center gap-3 text-[#706f6c] dark:text-[#A1A09A]">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400">
                                        <Pill className="h-3.5 w-3.5" />
                                    </span>
                                    Pharmacy dispensing & inventory
                                </li>
                            </ul>
                            <ul className="flex gap-3 text-sm leading-normal">
                                <li>
                                    <Link
                                        href={reception()}
                                        className="inline-block rounded-lg border border-blue-600 bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-2 text-sm font-medium text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:from-blue-700 hover:to-blue-600 hover:shadow-lg"
                                    >
                                        Explore Dashboards
                                    </Link>
                                </li>
                            </ul>
                        </div>
                        <div className="relative -mb-px flex w-full shrink-0 items-center justify-center overflow-hidden rounded-t-lg bg-gradient-to-br from-blue-500 to-indigo-600 lg:mb-0 lg:-ml-px lg:w-[438px] lg:rounded-t-none lg:rounded-r-lg dark:from-blue-700 dark:to-indigo-950">
                            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.2),transparent_50%)]" />
                            <div className="relative z-10 flex flex-col items-center gap-6 p-8 text-white">
                                <div className="flex h-24 w-24 animate-pulse items-center justify-center rounded-3xl bg-white/20 shadow-xl backdrop-blur-sm">
                                    <Stethoscope className="h-12 w-12" />
                                </div>
                                <div className="text-center">
                                    <h2 className="text-2xl font-bold">
                                        HMS System
                                    </h2>
                                    <p className="mt-1 text-blue-100">
                                        Modern hospital management
                                    </p>
                                </div>
                            </div>
                        </div>
                    </main>
                </div>

                <div className="w-full max-w-[335px] lg:max-w-4xl">
                    <h2 className="mb-4 text-lg font-semibold text-[#1b1b18] dark:text-[#EDEDEC]">
                        Department Dashboards
                    </h2>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <Link
                            href={reception()}
                            className="group relative flex flex-col gap-2 overflow-hidden rounded-xl border border-blue-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-lg dark:border-[#3E3E3A] dark:bg-[#161615] dark:hover:border-blue-500/50"
                        >
                            <div className="absolute -top-4 -right-4 h-20 w-20 rounded-full bg-blue-100/0 transition-all duration-500 group-hover:scale-150 group-hover:bg-blue-100/50 dark:bg-blue-900/0 dark:group-hover:bg-blue-900/30" />
                            <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-sm transition-transform duration-300 group-hover:scale-110">
                                <UserCheck className="h-5 w-5" />
                            </div>
                            <div className="relative font-medium text-[#1b1b18] dark:text-[#EDEDEC]">
                                Reception
                            </div>
                            <p className="relative text-xs text-[#706f6c] dark:text-[#A1A09A]">
                                Patient arrivals & appointments
                            </p>
                        </Link>
                        <Link
                            href={doctor()}
                            className="group relative flex flex-col gap-2 overflow-hidden rounded-xl border border-emerald-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-lg dark:border-[#3E3E3A] dark:bg-[#161615] dark:hover:border-emerald-500/50"
                        >
                            <div className="absolute -top-4 -right-4 h-20 w-20 rounded-full bg-emerald-100/0 transition-all duration-500 group-hover:scale-150 group-hover:bg-emerald-100/50 dark:bg-emerald-900/0 dark:group-hover:bg-emerald-900/30" />
                            <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-sm transition-transform duration-300 group-hover:scale-110">
                                <Stethoscope className="h-5 w-5" />
                            </div>
                            <div className="relative font-medium text-[#1b1b18] dark:text-[#EDEDEC]">
                                Doctor
                            </div>
                            <p className="relative text-xs text-[#706f6c] dark:text-[#A1A09A]">
                                Consultations & prescriptions
                            </p>
                        </Link>
                        <Link
                            href={laboratory()}
                            className="group relative flex flex-col gap-2 overflow-hidden rounded-xl border border-amber-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg dark:border-[#3E3E3A] dark:bg-[#161615] dark:hover:border-amber-500/50"
                        >
                            <div className="absolute -top-4 -right-4 h-20 w-20 rounded-full bg-amber-100/0 transition-all duration-500 group-hover:scale-150 group-hover:bg-amber-100/50 dark:bg-amber-900/0 dark:group-hover:bg-amber-900/30" />
                            <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-sm transition-transform duration-300 group-hover:scale-110">
                                <FlaskConical className="h-5 w-5" />
                            </div>
                            <div className="relative font-medium text-[#1b1b18] dark:text-[#EDEDEC]">
                                Laboratory
                            </div>
                            <p className="relative text-xs text-[#706f6c] dark:text-[#A1A09A]">
                                Lab tests & results
                            </p>
                        </Link>
                        <Link
                            href={pharmacy()}
                            className="group relative flex flex-col gap-2 overflow-hidden rounded-xl border border-purple-100 bg-white p-4 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-purple-300 hover:shadow-lg dark:border-[#3E3E3A] dark:bg-[#161615] dark:hover:border-purple-500/50"
                        >
                            <div className="absolute -top-4 -right-4 h-20 w-20 rounded-full bg-purple-100/0 transition-all duration-500 group-hover:scale-150 group-hover:bg-purple-100/50 dark:bg-purple-900/0 dark:group-hover:bg-purple-900/30" />
                            <div className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 text-white shadow-sm transition-transform duration-300 group-hover:scale-110">
                                <Pill className="h-5 w-5" />
                            </div>
                            <div className="relative font-medium text-[#1b1b18] dark:text-[#EDEDEC]">
                                Pharmacy
                            </div>
                            <p className="relative text-xs text-[#706f6c] dark:text-[#A1A09A]">
                                Dispensing & inventory
                            </p>
                        </Link>
                    </div>
                </div>

                <div className="hidden h-14.5 lg:block"></div>
            </div>
        </>
    );
}
