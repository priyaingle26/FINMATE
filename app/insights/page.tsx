'use client';

import { useAppStore } from '@/lib/store';
import BottomNav from '@/components/BottomNav';
import { Card, CardContent } from '@/components/ui/Card';
import { Info, AlertTriangle, ShieldCheck, Clock } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useRouter } from 'next/navigation';

export default function InsightsPage() {
    const { financials, user } = useAppStore();
    const router = useRouter();

    // Mock Alerts based on risk status (in real app, these would be persisted in store)
    const alerts = [];

    if (financials.scoreStatus === 'High Risk') {
        alerts.push({
            id: 1,
            type: 'warning',
            title: "Spending Limit Reached",
            message: "You've crossed your safe limit for today. Try to avoid any more purchases.",
            date: "Today, 4:00 PM"
        });
    }

    if (financials.scoreStatus === 'Watch') {
        alerts.push({
            id: 2,
            type: 'info',
            title: "Spending Higher than Usual",
            message: "Food delivery expenses are up 15% this week.",
            date: "Yesterday"
        });
    }

    // Always show a positive one
    alerts.push({
        id: 3,
        type: 'success',
        title: "Income Detected",
        message: "We noticed a credit of ₹850 yesterday. Good job!",
        date: "Yesterday, 10:00 AM"
    });

    return (
        <div className="min-h-screen bg-[var(--finmate-bg)] pb-24">
            <header className="bg-white px-6 py-6 border-b border-stone-200 sticky top-0 z-10 flex items-center gap-3">
                <Button variant="ghost" size="sm" onClick={() => router.back()} className="-ml-2">
                    Back
                </Button>
                <h1 className="text-xl font-bold text-[var(--finmate-primary)]">Alerts & Insights</h1>
            </header>

            <div className="p-6 space-y-4">
                {alerts.map(alert => (
                    <Card key={alert.id} className="border-0 shadow-sm relative overflow-hidden">
                        <div className={`absolute left-0 top-0 bottom-0 w-1 
                            ${alert.type === 'warning' ? 'bg-[var(--finmate-risk)]' :
                                alert.type === 'info' ? 'bg-[var(--finmate-accent)]' : 'bg-emerald-500'}
                        `} />
                        <CardContent className="p-5 pl-6">
                            <div className="flex justify-between items-start mb-1">
                                <h3 className="font-semibold text-stone-900">{alert.title}</h3>
                                {alert.type === 'warning' && <AlertTriangle className="h-4 w-4 text-[var(--finmate-risk)]" />}
                                {alert.type === 'info' && <Info className="h-4 w-4 text-[var(--finmate-accent)]" />}
                                {alert.type === 'success' && <ShieldCheck className="h-4 w-4 text-emerald-500" />}
                            </div>
                            <p className="text-stone-600 text-sm leading-relaxed mb-3">
                                {alert.message}
                            </p>
                            <div className="flex items-center text-xs text-stone-400">
                                <Clock className="h-3 w-3 mr-1" />
                                {alert.date}
                            </div>
                        </CardContent>
                    </Card>
                ))}

                {alerts.length === 0 && (
                    <div className="text-center py-20 text-stone-500">
                        <p>No new alerts.</p>
                        <p className="text-sm">You are on track!</p>
                    </div>
                )}
            </div>

            <BottomNav />
        </div>
    );
}
