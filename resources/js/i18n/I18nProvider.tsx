import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState
    
} from 'react';
import type {ReactNode} from 'react';
import { translations  } from './translations';
import type {Locale} from './translations';

type I18nContextValue = {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    t: (key: string, replacements?: Record<string, string | number>) => string;
    dir: 'ltr' | 'rtl';
};

const STORAGE_KEY = 'hms-locale';
const DEFAULT_LOCALE: Locale = 'en';

function resolveLocale(value: string | null): Locale {
    if (value === 'prs' || value === 'en') {
        return value;
    }

    return DEFAULT_LOCALE;
}

function getNestedValue(
    obj: Record<string, unknown>,
    path: string,
): string | undefined {
    const parts = path.split('.');
    let current: unknown = obj;

    for (const part of parts) {
        if (current === null || typeof current !== 'object') {
            return undefined;
        }

        current = (current as Record<string, unknown>)[part];
    }

    return typeof current === 'string' ? current : undefined;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
    const [locale, setLocaleState] = useState<Locale>(() => {
        if (typeof window === 'undefined') {
            return DEFAULT_LOCALE;
        }

        return resolveLocale(localStorage.getItem(STORAGE_KEY));
    });

    const setLocale = useCallback((next: Locale) => {
        setLocaleState(next);

        if (typeof window !== 'undefined') {
            localStorage.setItem(STORAGE_KEY, next);
            document.documentElement.lang = next === 'prs' ? 'fa-AF' : 'en';
            document.documentElement.dir = next === 'prs' ? 'rtl' : 'ltr';
        }
    }, []);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            document.documentElement.lang = locale === 'prs' ? 'fa-AF' : 'en';
            document.documentElement.dir = locale === 'prs' ? 'rtl' : 'ltr';
        }
    }, [locale]);

    const t = useCallback(
        (key: string, replacements?: Record<string, string | number>): string => {
            const value =
                getNestedValue(
                    translations[locale] as unknown as Record<string, unknown>,
                    key,
                ) ?? key;

            if (!replacements) {
                return value;
            }

            return Object.entries(replacements).reduce(
                (acc, [replaceKey, replaceValue]) => {
                    return acc.replace(
                        new RegExp(`{{${replaceKey}}}`, 'g'),
                        String(replaceValue),
                    );
                },
                value,
            );
        },
        [locale],
    );

    const value = useMemo(
        () => ({
            locale,
            setLocale,
            t,
            dir: (locale === 'prs' ? 'rtl' : 'ltr') as 'ltr' | 'rtl',
        }),
        [locale, setLocale, t],
    );

    return (
        <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
    );
}

export function useI18n() {
    const context = useContext(I18nContext);

    if (!context) {
        throw new Error('useI18n must be used within an I18nProvider');
    }

    return context;
}
