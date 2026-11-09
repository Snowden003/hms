import { ChevronDown, Plus, Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';

export interface SearchableMedicine {
    id: number;
    name: string;
    code: string;
    unit: string;
    stock_quantity: number;
    unit_price?: string;
}

interface MedicineSearchInputProps {
    medicines?: SearchableMedicine[];
    selected: SearchableMedicine | null;
    onSelect: (medicine: SearchableMedicine | null) => void;
    placeholder?: string;
    disabled?: boolean;
    className?: string;
}

export function MedicineSearchInput({
    medicines,
    selected,
    onSelect,
    placeholder = 'Search or select a medicine...',
    disabled = false,
    className,
}: MedicineSearchInputProps) {
    const isLocal = medicines !== undefined;
    const [query, setQuery] = useState('');
    const [isOpen, setIsOpen] = useState(false);
    const [results, setResults] = useState<SearchableMedicine[]>([]);
    const [loading, setLoading] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const filtered = useMemo(() => {
        if (!isLocal) {
            return results;
        }

        const cleanQuery = query.trim().toLowerCase();

        if (!cleanQuery) {
            return medicines;
        }

        return medicines.filter(
            (medicine) =>
                medicine.name.toLowerCase().includes(cleanQuery) ||
                medicine.code.toLowerCase().includes(cleanQuery),
        );
    }, [isLocal, medicines, query, results]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutside);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    useEffect(() => {
        if (isLocal) {
            return;
        }

        const controller = new AbortController();
        const timeout = setTimeout(async () => {
            if (!isOpen) {
                return;
            }

            setLoading(true);

            try {
                const response = await fetch(
                    `/api/medicines/search?query=${encodeURIComponent(query.trim())}`,
                    {
                        signal: controller.signal,
                        headers: { Accept: 'application/json' },
                    },
                );

                if (!response.ok) {
                    throw new Error('Search failed');
                }

                const data: SearchableMedicine[] = await response.json();
                setResults(data);
            } catch (error) {
                if (
                    error instanceof DOMException &&
                    error.name === 'AbortError'
                ) {
                    return;
                }

                setResults([]);
            } finally {
                setLoading(false);
            }
        }, 300);

        return () => {
            clearTimeout(timeout);
            controller.abort();
        };
    }, [isLocal, query, isOpen]);

    const handleSelect = (medicine: SearchableMedicine) => {
        onSelect(medicine);
        setQuery('');
        setResults([]);
        setIsOpen(false);
    };

    const handleClear = () => {
        onSelect(null);
        setQuery('');
        setResults([]);
    };

    return (
        <div ref={containerRef} className={cn('relative', className)}>
            {selected ? (
                <div className="flex items-center justify-between rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 dark:border-brand-900 dark:bg-brand-950/30">
                    <div>
                        <p className="font-medium text-foreground">
                            {selected.name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                            Stock: {selected.stock_quantity} {selected.unit}
                        </p>
                    </div>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleClear}
                        disabled={disabled}
                        className="h-8 w-8 p-0"
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            ) : (
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder={placeholder}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onFocus={() => setIsOpen(true)}
                        disabled={disabled}
                        className="pl-9 pr-8"
                    />
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                </div>
            )}

            {isOpen && !selected && (
                <div className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-xl border border-border bg-popover p-1 shadow-lg">
                    {filtered.length > 0 ? (
                        filtered.map((medicine) => (
                            <button
                                key={medicine.id}
                                type="button"
                                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors hover:bg-accent hover:text-accent-foreground"
                                onClick={() => handleSelect(medicine)}
                            >
                                <div>
                                    <p className="text-sm font-medium">
                                        {medicine.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {medicine.code} • Stock:{' '}
                                        {medicine.stock_quantity}{' '}
                                        {medicine.unit}
                                    </p>
                                </div>
                                <Plus className="h-4 w-4 shrink-0 text-muted-foreground" />
                            </button>
                        ))
                    ) : loading ? (
                        <div className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground">
                            <Spinner className="h-4 w-4" />
                            Searching...
                        </div>
                    ) : (
                        <p className="px-3 py-2 text-sm text-muted-foreground">
                            No medicines found.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
