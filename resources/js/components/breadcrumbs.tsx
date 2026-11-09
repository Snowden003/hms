import { Link } from '@inertiajs/react';
import { Fragment } from 'react';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { useI18n } from '@/i18n';
import type { BreadcrumbItem as BreadcrumbItemType } from '@/types';

const breadcrumbKeyMap: Record<string, string> = {
    Reception: 'nav.reception',
    Dashboard: 'nav.dashboard',
    Patients: 'nav.patients',
    Visits: 'nav.visits',
    Finance: 'nav.finance',
    Invoices: 'nav.invoices',
    'Payment Checks': 'nav.paymentChecks',
    Doctors: 'nav.doctors',
    'Doctors Management': 'doctors.title',
    'How to Use': 'nav.howToUse',
    Prescriptions: 'nav.prescriptions',
    'Lab Tests': 'nav.labTests',
    Pharmacy: 'nav.pharmacy',
    Laboratory: 'nav.laboratory',
};

export function Breadcrumbs({
    breadcrumbs,
}: {
    breadcrumbs: BreadcrumbItemType[];
}) {
    const { t } = useI18n();

    return (
        <>
            {breadcrumbs.length > 0 && (
                <Breadcrumb>
                    <BreadcrumbList>
                        {breadcrumbs.map((item, index) => {
                            const isLast = index === breadcrumbs.length - 1;
                            const key = breadcrumbKeyMap[item.title];
                            const title = key ? t(key) : item.title;

                            return (
                                <Fragment key={index}>
                                    <BreadcrumbItem>
                                        {isLast ? (
                                            <BreadcrumbPage>
                                                {title}
                                            </BreadcrumbPage>
                                        ) : (
                                            <BreadcrumbLink asChild>
                                                <Link href={item.href}>
                                                    {title}
                                                </Link>
                                            </BreadcrumbLink>
                                        )}
                                    </BreadcrumbItem>
                                    {!isLast && <BreadcrumbSeparator />}
                                </Fragment>
                            );
                        })}
                    </BreadcrumbList>
                </Breadcrumb>
            )}
        </>
    );
}
