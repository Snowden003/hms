import { Languages } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useI18n  } from '@/i18n';
import type {Locale} from '@/i18n';
import { cn } from '@/lib/utils';

const options: { value: Locale; label: string }[] = [
    { value: 'en', label: 'English' },
    { value: 'prs', label: 'دری' },
];

export function LanguageSwitcher({ className }: { className?: string }) {
    const { locale, setLocale, t } = useI18n();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className={cn('group h-9 w-9', className)}
                >
                    <Languages className="h-5 w-5 transition-transform duration-200 group-hover:rotate-12" />
                    <span className="sr-only">{t('language.label')}</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                {options.map((option) => (
                    <DropdownMenuItem
                        key={option.value}
                        onClick={() => setLocale(option.value)}
                        className={
                            locale === option.value ? 'bg-accent' : undefined
                        }
                    >
                        {option.label}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
