import { Link, usePage } from '@inertiajs/react';
import {
    IconBell,
    IconBrain,
    IconBuildingHospital,
    IconCalendarEvent,
    IconCalendarTime,
    IconCashRegister,
    IconClipboardList,
    IconFlask,
    IconHelpCircle,
    IconHome,
    IconMoneybag,
    IconPackage,
    IconPill,
    IconReceiptDollar,
    IconShoppingCart,
    IconStethoscope,
    IconUserHeart,
    IconUsers,
    IconWallet,
} from '@tabler/icons-react';
import { useMemo } from 'react';
import AppLogo from '@/components/app-logo';
import { NavUser } from '@/components/nav-user';
import { Badge } from '@/components/ui/badge';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarTrigger,
} from '@/components/ui/sidebar';
import { useI18n } from '@/i18n';
import { toUrl } from '@/lib/utils';
import { dashboard } from '@/routes';
import { index as appointments } from '@/routes/appointments';
import {
    admin,
    aiAgent,
    doctor,
    doctors,
    laboratory,
    laboratoryManagement,
    pharmacy,
    pharmacyManagement,
    reception,
} from '@/routes/dashboards';
import { patients as doctorPatients } from '@/routes/dashboards/doctor';
import { howToUse } from '@/routes/dashboards/reception';
import { index as finance } from '@/routes/finance';
import { index as inventoryIndex } from '@/routes/inventory';
import {
    index as invoices,
    paymentChecks as paymentChecksRoute,
} from '@/routes/invoices';
import { index as labTests } from '@/routes/lab-tests';
import { index as notifications } from '@/routes/notifications';
import {
    create as salesCreate,
    index as salesIndex,
} from '@/routes/over-the-counter-sales';
import { index as patients } from '@/routes/patients';
import { index as prescriptions } from '@/routes/prescriptions';
import { index as purchasesIndex } from '@/routes/purchases';
import { index as visits } from '@/routes/visits';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: admin(),
        icon: IconHome,
        roles: ['admin'],
        group: 'Overview',
    },
    {
        title: 'Reception',
        href: reception(),
        icon: IconUserHeart,
        roles: ['receptionist', 'admin'],
        group: 'Overview',
    },
    {
        title: 'How to Use',
        href: howToUse(),
        icon: IconHelpCircle,
        roles: ['receptionist', 'admin'],
        group: 'Overview',
    },
    {
        title: 'Patients',
        href: patients(),
        icon: IconUsers,
        roles: ['receptionist', 'admin'],
        group: 'Patients',
    },
    {
        title: 'Visits',
        href: visits(),
        icon: IconCalendarEvent,
        roles: ['receptionist', 'admin'],
        group: 'Patients',
    },
    {
        title: 'Appointments',
        href: appointments(),
        icon: IconCalendarTime,
        roles: ['receptionist', 'doctor', 'admin'],
        group: 'Patients',
    },
    {
        title: 'Finance',
        href: finance(),
        icon: IconMoneybag,
        roles: ['receptionist', 'admin'],
        group: 'Finance',
    },
    {
        title: 'Invoices',
        href: invoices(),
        icon: IconWallet,
        roles: ['receptionist', 'admin'],
        group: 'Finance',
    },
    {
        title: 'Payment Checks',
        href: paymentChecksRoute(),
        icon: IconReceiptDollar,
        roles: ['receptionist', 'admin'],
        group: 'Finance',
    },
    {
        title: 'Prescriptions',
        href: prescriptions(),
        icon: IconClipboardList,
        roles: ['receptionist', 'admin'],
        group: 'Clinical',
    },
    {
        title: 'Doctors',
        href: doctors(),
        icon: IconStethoscope,
        roles: ['receptionist', 'admin'],
        group: 'Staff & Services',
    },
    {
        title: 'Pharmacy Mgmt',
        href: pharmacyManagement(),
        icon: IconBuildingHospital,
        roles: ['receptionist', 'admin'],
        group: 'Staff & Services',
    },
    {
        title: 'Laboratory Mgmt',
        href: laboratoryManagement(),
        icon: IconFlask,
        roles: ['receptionist', 'admin'],
        group: 'Staff & Services',
    },
    {
        title: 'Doctor',
        href: doctor(),
        icon: IconStethoscope,
        roles: ['doctor', 'admin'],
        group: 'Overview',
    },
    {
        title: 'My Patients',
        href: doctorPatients.url(),
        icon: IconUsers,
        roles: ['doctor', 'admin'],
        group: 'Patients',
    },
    {
        title: 'Prescriptions',
        href: prescriptions(),
        icon: IconClipboardList,
        roles: ['doctor', 'pharmacist'],
        group: 'Clinical',
    },
    {
        title: 'Lab Tests',
        href: labTests(),
        icon: IconFlask,
        roles: ['doctor', 'receptionist', 'admin'],
        group: 'Clinical',
    },
    {
        title: 'Notifications',
        href: notifications(),
        icon: IconBell,
        roles: ['doctor', 'admin'],
        group: 'Overview',
    },
    {
        title: 'Pharmacy',
        href: pharmacy(),
        icon: IconPill,
        roles: ['pharmacist', 'admin'],
        group: 'Overview',
    },
    {
        title: 'AI Agent',
        href: aiAgent(),
        icon: IconBrain,
        roles: ['pharmacist', 'admin'],
        group: 'Overview',
    },
    {
        title: 'Sales',
        href: salesIndex(),
        icon: IconShoppingCart,
        roles: ['pharmacist', 'admin'],
        group: 'Clinical',
    },
    {
        title: 'Purchases',
        href: purchasesIndex(),
        icon: IconCashRegister,
        roles: ['pharmacist', 'admin'],
        group: 'Clinical',
    },
    {
        title: 'Sell Medicine',
        href: salesCreate(),
        icon: IconShoppingCart,
        roles: ['pharmacist', 'admin'],
        group: 'Clinical',
    },
    {
        title: 'Inventory',
        href: inventoryIndex(),
        icon: IconPackage,
        roles: ['pharmacist', 'admin'],
        group: 'Clinical',
    },
    {
        title: 'Notifications',
        href: notifications(),
        icon: IconBell,
        roles: ['pharmacist'],
        group: 'Overview',
    },
    {
        title: 'Laboratory',
        href: laboratory(),
        icon: IconFlask,
        roles: ['lab_technician', 'admin'],
        group: 'Overview',
    },
    {
        title: 'Lab Tests',
        href: labTests(),
        icon: IconClipboardList,
        roles: ['lab_technician'],
        group: 'Clinical',
    },
    {
        title: 'Notifications',
        href: notifications(),
        icon: IconBell,
        roles: ['lab_technician'],
        group: 'Overview',
    },
];

const titleToKey: Record<string, string> = {
    Dashboard: 'nav.dashboard',
    Reception: 'nav.reception',
    'How to Use': 'nav.howToUse',
    Patients: 'nav.patients',
    Visits: 'nav.visits',
    Finance: 'nav.finance',
    Invoices: 'nav.invoices',
    'Payment Checks': 'nav.paymentChecks',
    Prescriptions: 'nav.prescriptions',
    Doctors: 'nav.doctors',
    'Pharmacy Mgmt': 'nav.pharmacyManagement',
    'Laboratory Mgmt': 'nav.laboratoryManagement',
    Doctor: 'nav.doctor',
    'My Patients': 'nav.myPatients',
    'Lab Tests': 'nav.labTests',
    Notifications: 'nav.notifications',
    Pharmacy: 'nav.pharmacy',
    Sales: 'nav.sales',
    Purchases: 'nav.purchases',
    'Sell Medicine': 'nav.sellMedicine',
    Inventory: 'nav.inventory',
    Appointments: 'nav.appointments',
    Laboratory: 'nav.laboratory',
};

const groupToKey: Record<string, string> = {
    Overview: 'nav.groups.overview',
    Patients: 'nav.groups.patients',
    Finance: 'nav.groups.finance',
    Clinical: 'nav.groups.clinical',
    'Staff & Services': 'nav.groups.staffAndServices',
    Menu: 'nav.groups.menu',
};

function dashboardHref(role: string | undefined) {
    switch (role) {
        case 'receptionist':
            return reception();
        case 'doctor':
            return doctor();
        case 'pharmacist':
            return pharmacy();
        case 'lab_technician':
            return laboratory();
        default:
            return dashboard();
    }
}

function NavItemRenderer({
    item,
    index,
    isActive,
    waitingPatientsCount,
    pendingPrescriptionsCount,
    unpaidPaymentsCount,
}: {
    item: NavItem;
    index: number;
    isActive: (href?: NavItem['href']) => boolean;
    waitingPatientsCount: number;
    pendingPrescriptionsCount: number;
    unpaidPaymentsCount: number;
}) {
    const { t } = useI18n();
    const active = item.href !== undefined && isActive(item.href);
    const Icon = item.icon;
    const showWaitingBadge =
        item.title === 'My Patients' && waitingPatientsCount > 0;
    const showPendingPrescriptionsBadge =
        item.title === 'Pharmacy' && pendingPrescriptionsCount > 0;
    const showUnpaidPaymentsBadge =
        item.title === 'Payment Checks' && unpaidPaymentsCount > 0;
    const hasAnyBadge =
        showWaitingBadge || showPendingPrescriptionsBadge || showUnpaidPaymentsBadge;
    const label = t(titleToKey[item.title] ?? item.title);

    return (
        <SidebarMenuItem
            className="animate-fade-in-up group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center"
            style={{ animationDelay: `${Math.min(index, 12) * 30}ms` }}
        >
            <SidebarMenuButton
                asChild
                isActive={active}
                tooltip={{ children: label }}
                className="group/item relative h-11 origin-center overflow-visible rounded-xl px-2.5 text-sidebar-foreground/75 transition-all duration-200 ease-out hover:scale-[1.02] hover:bg-white/60 hover:text-foreground hover:shadow-xs dark:hover:bg-white/5 data-[active=true]:bg-gradient-to-r data-[active=true]:from-sky-500 data-[active=true]:via-blue-600 data-[active=true]:to-indigo-600 data-[active=true]:font-semibold data-[active=true]:text-white data-[active=true]:shadow-lg data-[active=true]:shadow-sky-500/25 data-[active=true]:ring-1 data-[active=true]:ring-white/30 group-data-[collapsible=icon]:!size-10 group-data-[collapsible=icon]:!p-0 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:mx-auto"
            >
                <Link href={item.href ?? '#'} prefetch className="group-data-[collapsible=icon]:justify-center">
                    {active && (
                        <span className="absolute top-1/2 start-0 h-6 w-1 -translate-y-1/2 rounded-e-full bg-cyan-300 shadow-[0_0_10px_#38bdf8] group-data-[collapsible=icon]:h-5 group-data-[collapsible=icon]:w-1" />
                    )}
                    {Icon && (
                        <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-muted/60 border border-black/5 transition-all duration-200 group-hover/item:scale-110 group-hover/item:bg-primary/10 group-hover/item:border-primary/20 dark:bg-white/5 dark:border-white/10 group-data-[active=true]:bg-white/20 group-data-[active=true]:border-white/30 group-data-[active=true]:shadow-xs">
                            <Icon className="h-4.5 w-4.5 shrink-0 text-sidebar-foreground/70 transition-colors group-hover/item:text-primary group-data-[active=true]:text-white" />
                            {hasAnyBadge && (
                                <span className="absolute -top-0.5 -end-0.5 hidden h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900 group-data-[collapsible=icon]:block animate-pulse" />
                            )}
                        </span>
                    )}
                    <span className="font-medium transition-colors group-data-[active=true]:text-white group-data-[collapsible=icon]:hidden">
                        {label}
                    </span>
                    {showWaitingBadge && (
                        <Badge
                            variant="destructive"
                            className="ms-auto h-5 min-w-5 justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white shadow-xs shadow-rose-500/40 ring-1 ring-white/20 group-data-[collapsible=icon]:hidden"
                        >
                            {waitingPatientsCount}
                        </Badge>
                    )}
                    {showPendingPrescriptionsBadge && (
                        <Badge
                            variant="destructive"
                            className="ms-auto h-5 min-w-5 justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white shadow-xs shadow-rose-500/40 ring-1 ring-white/20 group-data-[collapsible=icon]:hidden"
                        >
                            {pendingPrescriptionsCount}
                        </Badge>
                    )}
                    {showUnpaidPaymentsBadge && (
                        <Badge
                            variant="destructive"
                            className="ms-auto h-5 min-w-5 justify-center rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white shadow-xs shadow-rose-500/40 ring-1 ring-white/20 group-data-[collapsible=icon]:hidden"
                        >
                            {unpaidPaymentsCount}
                        </Badge>
                    )}
                </Link>
            </SidebarMenuButton>
        </SidebarMenuItem>
    );
}

export function AppSidebar() {
    const {
        auth,
        waitingPatientsCount,
        pendingPrescriptionsCount,
        unpaidPaymentsCount,
    } = usePage().props;
    const currentUrl = usePage().url;
    const userRole = auth.user?.role as string | undefined;

    const visibleItems = mainNavItems.filter(
        (item) => !item.roles || item.roles.includes(userRole ?? ''),
    );

    const allHrefs = useMemo(
        () => visibleItems.map((item) => toUrl(item.href ?? '')),
        [visibleItems],
    );

    const activeHref = useMemo(() => {
        const currentPath = currentUrl.split('?')[0];

        const matches = (href?: NavItem['href']) => {
            if (href === undefined) {
                return false;
            }

            const hrefPath = toUrl(href).split('?')[0];

            return (
                currentPath === hrefPath ||
                currentPath.startsWith(hrefPath + '/')
            );
        };

        const matchingHrefs = allHrefs.filter(matches);

        if (matchingHrefs.length === 0) {
            return null;
        }

        return matchingHrefs.sort((a, b) => b.length - a.length)[0];
    }, [allHrefs, currentUrl]);

    const isActive = (href?: NavItem['href']) =>
        href !== undefined && activeHref === toUrl(href);

    const groupedItems = useMemo(() => {
        const groups: Record<string, NavItem[]> = {};

        for (const item of visibleItems) {
            const key = item.group ?? 'Menu';

            if (!groups[key]) {
                groups[key] = [];
            }

            groups[key].push(item);
        }

        return groups;
    }, [visibleItems]);

    const { t, dir } = useI18n();

    const sortedGroups = useMemo(() => {
        const order = ['Overview', 'Patients', 'Finance', 'Clinical', 'Staff & Services', 'Menu'];

        return Object.keys(groupedItems).sort(
            (a, b) => order.indexOf(a) - order.indexOf(b),
        );
    }, [groupedItems]);

    const hasMultipleGroups = sortedGroups.length > 1;

    let itemCounter = 0;

    return (
        <Sidebar
            side={dir === 'rtl' ? 'right' : 'left'}
            collapsible="icon"
            variant="floating"
            className="!bg-transparent"
        >
            <SidebarHeader className="border-b border-sidebar-border/40 p-2.5 group-data-[collapsible=icon]:p-1.5 bg-gradient-to-b from-white/30 to-transparent dark:from-white/5 transition-all">
                <div className="flex items-center justify-between gap-1 overflow-hidden group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:gap-2">
                    <Link
                        href={dashboardHref(userRole)}
                        prefetch
                        className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden rounded-xl p-1.5 transition-colors duration-200 hover:bg-white/40 dark:hover:bg-white/5 group-data-[collapsible=icon]:flex-none group-data-[collapsible=icon]:p-0.5 group-data-[collapsible=icon]:justify-center"
                        title={t('nav.dashboard')}
                    >
                        <AppLogo />
                    </Link>
                    <SidebarTrigger
                        className="h-8 w-8 shrink-0 rounded-lg border border-white/30 dark:border-white/10 bg-white/40 dark:bg-white/5 text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-white/70 dark:hover:bg-white/15 shadow-xs transition-all hover:scale-105 active:scale-95"
                        title={t('nav.toggleSidebar')}
                    />
                </div>
            </SidebarHeader>

            <SidebarContent className="py-2.5 group-data-[collapsible=icon]:py-2 group-data-[collapsible=icon]:overflow-x-hidden">
                {sortedGroups.map((group, idx) => (
                    <SidebarGroup
                        key={group}
                        className={`px-2.5 group-data-[collapsible=icon]:px-1 group-data-[collapsible=icon]:py-1 ${idx > 0 && hasMultipleGroups ? 'mt-1.5 border-t border-sidebar-border/30 pt-3 group-data-[collapsible=icon]:pt-1.5 group-data-[collapsible=icon]:mt-1' : 'pt-1.5'}`}
                    >
                        {hasMultipleGroups && (
                            <SidebarGroupLabel className="mb-1.5 flex items-center gap-1.5 px-2 text-[10px] font-bold tracking-widest text-muted-foreground/60 uppercase group-data-[collapsible=icon]:hidden">
                                <span className="h-1 w-1 rounded-full bg-primary/40" />
                                {t(groupToKey[group] ?? group)}
                            </SidebarGroupLabel>
                        )}
                        <SidebarMenu className="gap-1 group-data-[collapsible=icon]:items-center">
                            {groupedItems[group].map((item) => (
                                <NavItemRenderer
                                    key={item.title + item.group}
                                    item={item}
                                    index={itemCounter++}
                                    isActive={isActive}
                                    waitingPatientsCount={waitingPatientsCount}
                                    pendingPrescriptionsCount={
                                        pendingPrescriptionsCount
                                    }
                                    unpaidPaymentsCount={unpaidPaymentsCount}
                                />
                            ))}
                        </SidebarMenu>
                    </SidebarGroup>
                ))}
            </SidebarContent>

            <SidebarFooter className="border-t border-sidebar-border/40 p-2.5 group-data-[collapsible=icon]:p-1.5 bg-gradient-to-t from-white/30 to-transparent dark:from-white/5">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
