import { Head } from '@inertiajs/react';
import {
    IconBrain,
    IconSend,
    IconTrash,
    IconTrendingUp,
} from '@tabler/icons-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/ui/page-header';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { useI18n } from '@/i18n';
import { formatCurrency } from '@/lib/utils';
import { aiAgent } from '@/routes/dashboards';
import { chat as aiAgentChat } from '@/routes/dashboards/ai-agent';

interface AiAgentProps {
    agent: {
        provider: string;
        name: string;
    };
}

interface Message {
    id: string;
    role: 'user' | 'agent';
    content: string;
    data?: Record<string, unknown> | null;
    createdAt: string;
}

const STORAGE_KEY = 'hms-ai-agent-messages';

const QUICK_PROMPTS = [
    'What are my total sales today?',
    'What are my total purchases this week?',
    'What is my net profit this month?',
    'Show me sales vs purchases for today',
];

export default function AiAgentChat({ agent }: AiAgentProps) {
    const { t } = useI18n();
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    // ── Persistence ────────────────────────────────────────────────
    useEffect(() => {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (stored) {
            try {
                setMessages(JSON.parse(stored));
            } catch {
                // ignore corrupt storage
            }
        }
    }, []);

    useEffect(() => {
        if (messages.length > 0) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
        }
    }, [messages]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const clearChat = useCallback(() => {
        setMessages([]);
        localStorage.removeItem(STORAGE_KEY);
    }, []);

    const addSystemMessage = useCallback(() => {
        const welcome: Message = {
            id: crypto.randomUUID(),
            role: 'agent',
            content: t('aiAgent.welcome', { name: agent.name, provider: agent.provider }),
            createdAt: new Date().toISOString(),
        };
        setMessages([welcome]);
    }, [agent, t]);

    useEffect(() => {
        if (messages.length === 0) {
            addSystemMessage();
        }
    }, [addSystemMessage, messages.length]);

    const sendMessage = async (message: string) => {
        if (!message.trim() || loading) {
return;
}

        const userMessage: Message = {
            id: crypto.randomUUID(),
            role: 'user',
            content: message,
            createdAt: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        inputRef.current?.focus();
        setLoading(true);

        const loadingMessage: Message = {
            id: crypto.randomUUID(),
            role: 'agent',
            content: t('aiAgent.typing'),
            createdAt: new Date().toISOString(),
        };

        setMessages((prev) => [...prev, loadingMessage]);

        try {
            const csrfToken =
                (
                    document.querySelector(
                        'meta[name="csrf-token"]',
                    ) as HTMLMetaElement | null
                )?.content ?? '';

            const response = await fetch(aiAgentChat.url(), {
                method: 'POST',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-Requested-With': 'XMLHttpRequest',
                    'X-CSRF-TOKEN': csrfToken,
                },
                credentials: 'same-origin',
                body: JSON.stringify({ message }),
            });

            if (!response.ok) {
                const payload = await response.json().catch(() => null);

                throw new Error(
                    payload?.response ?? `Request failed: ${response.status}`,
                );
            }

            const data = (await response.json()) as {
                response: string;
                data: Record<string, unknown> | null;
            };

            setMessages((prev) =>
                prev.filter((m) => m.id !== loadingMessage.id),
            );
            setMessages((prev) => [...prev, {
                id: crypto.randomUUID(),
                role: 'agent',
                content: data.response,
                data: data.data,
                createdAt: new Date().toISOString(),
            }]);
        } catch (error) {
            setMessages((prev) =>
                prev.filter((m) => m.id !== loadingMessage.id),
            );
            setMessages((prev) => [...prev, {
                id: crypto.randomUUID(),
                role: 'agent',
                content:
                    error instanceof Error
                        ? error.message
                        : t('aiAgent.error'),
                createdAt: new Date().toISOString(),
            }]);
            toast.error(t('aiAgent.errorToast'));
        } finally {
            setLoading(false);
        }
    };

    const handleQuickPrompt = (prompt: string) => {
        void sendMessage(prompt);
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        await sendMessage(input);
    };

    const renderMoneyCard = (title: string, value: number, color: string) => (
        <div className="p-3 rounded-xl bg-muted/50 border border-border/60">
            <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">
                {title}
            </div>
            <div className={`text-lg font-bold ${color}`}>{formatCurrency(value)}</div>
        </div>
    );

    const renderDataSummary = (data: Record<string, unknown>) => {
        const totalSales = Number(data.totalSales ?? 0);
        const totalPurchases = Number(data.totalPurchases ?? 0);
        const netProfit = Number(data.netProfit ?? 0);
        const profitMargin = Number(data.profitMargin ?? 0);
        const profitColor = netProfit >= 0 ? 'text-success' : 'text-destructive';

        return (
            <div className="mt-4 grid gap-3 sm:grid-cols-3 border-t border-border pt-4">
                {renderMoneyCard(t('aiAgent.data.totalSales'), totalSales, 'text-primary')}
                {renderMoneyCard(t('aiAgent.data.totalPurchases'), totalPurchases, 'text-destructive')}
                <div className="p-3 rounded-xl bg-muted/50 border border-border/60">
                    <div className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">
                        {t('aiAgent.data.netProfit')}
                    </div>
                    <div className={`text-lg font-bold ${profitColor}`}>
                        {formatCurrency(netProfit)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                        {profitMargin.toFixed(1)}% {t('aiAgent.data.margin')}
                    </div>
                </div>
            </div>
        );
    };

    const formatTime = (iso: string) => {
        return new Date(iso).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    return (
        <div className="space-y-6 p-4 sm:p-6 lg:p-8">
            <Head title={t('aiAgent.title')} />

            <PageHeader
                title={t('aiAgent.title')}
                description={t('aiAgent.description', { provider: agent.provider })}
                icon={IconBrain}
                breadcrumbs={[
                    { title: 'Pharmacy', href: aiAgent.url() },
                ]}
            >
                <Button
                    size="sm"
                    variant="outline"
                    onClick={clearChat}
                    aria-label={t('aiAgent.clearChat')}
                >
                    <IconTrash className="mr-2 h-4 w-4" />
                    {t('aiAgent.newChat')}
                </Button>
            </PageHeader>

            <Card className="h-[calc(100vh-14rem)] flex flex-col shadow-card">
                <CardHeader className="flex flex-row items-center justify-between pb-3">
                    <div className="flex items-center gap-2">
                        <CardTitle className="flex items-center gap-2">
                            <IconBrain className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                            {t('aiAgent.chatTitle')}
                        </CardTitle>
                        <CardDescription className="text-xs">
                            {t('aiAgent.chatSubtitle')}
                        </CardDescription>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span className="flex h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                        <span>{t('aiAgent.online')}</span>
                    </div>
                </CardHeader>

                <CardContent className="flex-1 min-h-0 flex flex-col">
                    {/* Draft / suggested questions shown before the first exchange */}
                    {messages.length <= 1 && (
                        <div className="p-4 space-y-2 border-b border-border/40 bg-muted/30">
                            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                {t('aiAgent.tryAsking')}
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {QUICK_PROMPTS.map((prompt) => (
                                    <Button
                                        key={prompt}
                                        variant="outline"
                                        size="sm"
                                        onClick={() => handleQuickPrompt(prompt)}
                                        className="text-left text-sm text-muted-foreground hover:text-foreground hover:border-border/60"
                                        aria-label={prompt}
                                    >
                                        {prompt}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                                <IconTrendingUp className="h-12 w-12 mb-3 opacity-50" />
                                <p>{t('aiAgent.noMessages')}</p>
                            </div>
                        ) : null}

                        {messages.map((message) => (
                            <div
                                key={message.id}
                                className={`flex flex-col gap-1 ${
                                    message.role === 'user' ? 'items-end' : 'items-start'
                                }`}
                            >
                                <div className="max-w-[85%]">
                                    <div className={message.role === 'user'
                                        ? 'flex items-end justify-end gap-1.5 mb-0.5'
                                        : 'flex items-start gap-1.5 mb-0.5'}>
                                        {message.role === 'agent' && (
                                            <>
                                                <IconBrain className="h-3 w-3 text-brand-500 dark:text-brand-400" />
                                                <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-400">
                                                    {agent.name}
                                                </span>
                                            </>
                                        )}
                                        <span className="text-[10px] text-muted-foreground">
                                            {formatTime(message.createdAt)}
                                        </span>
                                        {message.role === 'user' && (
                                            <span className="text-[10px] font-semibold text-primary">
                                                {t('aiAgent.you')}
                                            </span>
                                        )}
                                    </div>
                                    <div className={message.role === 'user'
                                        ? 'rounded-2xl p-3 bg-primary text-primary-foreground'
                                        : 'rounded-2xl p-3 bg-muted text-muted-foreground border border-border/60'}>
                                        {message.content}
                                    </div>
                                    {message.data && message.role === 'agent' && (
                                        <div className="mt-2">
                                            {renderDataSummary(message.data)}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}

                        {loading ? (
                            <div className="flex items-start gap-2">
                                <div className="flex h-3 w-3 items-center rounded-full bg-brand-500 dark:bg-brand-400">
                                    <Skeleton className="h-2.5 w-2.5 rounded-full" />
                                </div>
                                <span className="text-xs text-muted-foreground">
                                    {t('aiAgent.typing')}
                                </span>
                            </div>
                        ) : null}

                        <div ref={messagesEndRef} />
                    </div>

                    <Separator className="my-2" />

                    <form onSubmit={handleSend} className="p-3 gap-2 border-t border-border/40 bg-background">
                        <div className="flex items-end gap-2">
                            <Input
                                ref={inputRef}
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={t('aiAgent.placeholder')}
                                disabled={loading}
                                className="flex-1"
                                aria-label={t('aiAgent.messageInput')}
                            />
                            <Button
                                type="submit"
                                disabled={loading || !input.trim()}
                                className="text-primary hover:bg-primary/5"
                            >
                                <IconSend className="h-4 w-4" />
                            </Button>
                        </div>
                        {loading ? (
                            <p className="text-xs text-muted-foreground text-center">
                                {t('aiAgent.processing')}
                            </p>
                        ) : null}
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}

AiAgentChat.layout = {
    breadcrumbs: [
        {
            title: 'Pharmacy',
            href: aiAgent.url(),
        },
    ],
};
