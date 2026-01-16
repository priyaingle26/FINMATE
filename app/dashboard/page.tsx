'use client';

import { useAppStore } from '@/lib/store';
import BottomNav from '@/components/BottomNav';
import { Card, CardContent } from '@/components/ui/Card';
import { ShieldCheck, AlertTriangle, TrendingUp, Info } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import SmsSimulator from '@/components/SmsSimulator';

export default function DashboardPage() {
    const { financials, user, transactions } = useAppStore();
    const router = useRouter();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        if (!user.onboardingCompleted) {
            router.push('/onboarding');
        }
    }, [user.onboardingCompleted, router]);

    if (!mounted) return null;

    // Determine Risk Color/Icon
    const isRisk = financials.scoreStatus === 'High Risk';
    const isWatch = financials.scoreStatus === 'Watch';

    return (
        <div className="min-h-screen bg-[var(--finmate-bg)] pb-20">
            {/* Header */}
            <header className="bg-[var(--finmate-primary)] text-white p-6 pb-24 rounded-b-[2.5rem] shadow-lg">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <p className="text-emerald-100 text-sm">Hello,</p>
                        <h1 className="text-2xl font-bold">{user.name || 'Partner'}</h1>
                    </div>
                    <div className="bg-white/10 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm">
                        {user.workType || 'Gig Worker'}
                    </div>
                </div>

                <div className="text-center space-y-2">
                    <p className="text-emerald-100 font-medium opacity-90">SAFE TO SPEND TODAY</p>
                    <div className="text-5xl font-extrabold tracking-tight">
                        ₹{financials.safeToSpend.toLocaleString()}
                    </div>
                    <p className="text-xs text-emerald-200/80">
                        Resets at midnight • Calculated from balance
                    </p>
                </div>
            </header>

            {/* Content Body */}
            <div className="-mt-16 px-6 space-y-5">

                {/* Balance Card */}
                <Card className="shadow-lg border-0 shadow-emerald-900/5">
                    <CardContent className="p-5 flex justify-between items-center">
                        <div>
                            <p className="text-stone-500 text-xs font-medium uppercase tracking-wider">Current Balance</p>
                            <p className="text-2xl font-bold text-stone-900">₹{financials.balance.toLocaleString()}</p>
                        </div>
                        <div className={`px-3 py-1.5 rounded-lg flex items-center gap-2 text-sm font-medium
                            ${isRisk ? 'bg-[var(--finmate-risk)] text-white' :
                                isWatch ? 'bg-[var(--finmate-accent)] text-white' : 'bg-emerald-100 text-[var(--finmate-primary)]'}
                        `}>
                            {isRisk ? <AlertTriangle className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
                            {financials.scoreStatus}
                        </div>
                    </CardContent>
                </Card>

                {/* AI Insight Pill */}
                <div
                    className="bg-white rounded-xl p-4 border border-stone-200 shadow-sm flex items-start gap-3 cursor-pointer active:bg-stone-50 transition-colors"
                    onClick={() => router.push('/insights')}
                >
                    <div className="bg-[var(--finmate-accent)]/10 p-2 rounded-full shrink-0">
                        <Info className="h-5 w-5 text-[var(--finmate-accent)]" />
                    </div>
                    <div>
                        <p className="font-medium text-[var(--finmate-primary)] text-sm mb-0.5">Finmate Insight</p>
                        <p className="text-stone-600 text-sm leading-relaxed">
                            You can safely spend ₹{financials.safeToSpend} today. Avoid swiggy orders to boost your score!
                        </p>
                    </div>
                </div>

                {/* Quick Score Preview */}
                <Card
                    className="bg-stone-900 text-white border-0 cursor-pointer active:scale-95 transition-transform"
                    onClick={() => router.push('/credit-score')}
                >
                    <CardContent className="p-5 flex items-center justify-between">
                        <div>
                            <p className="text-stone-400 text-xs font-medium mb-1">LIVING CREDIT SCORE</p>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-bold">{financials.creditScore}</span>
                                <span className="text-stone-400 text-sm">/ 100</span>
                            </div>
                        </div>
                        <div className="h-12 w-12 rounded-full border-4 border-emerald-500 flex items-center justify-center bg-stone-800">
                            <TrendingUp className="h-5 w-5 text-emerald-500" />
                        </div>
                    </CardContent>
                </Card>

                {/* SMS Simulator (Demo Feature) */}
                <div className="pt-4">
                    <SmsSimulator />
                </div>

            </div>

            <BottomNav />
        </div>
    );
}
