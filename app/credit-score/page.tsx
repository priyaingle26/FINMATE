'use client';

import { useAppStore } from '@/lib/store';
import BottomNav from '@/components/BottomNav';
import ScoreGauge from '@/components/ScoreGauge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { calculateLivingCreditScore } from '@/lib/agents/creditScore';
import { useMemo } from 'react';
import { ShieldCheck, Target, PiggyBank, Briefcase, TrendingUp, AlertOctagon } from 'lucide-react';

export default function CreditScorePage() {
    const { transactions, user, financials } = useAppStore();

    // Re-calculate breakdown on render to get latest factors
    const breakdown = useMemo(() => {
        return calculateLivingCreditScore(transactions, user, financials);
    }, [transactions, user, financials]);

    const factors = [
        { label: 'Income Stability', score: breakdown.factors.incomeStability * 5, icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-100' }, // Scaled to 100 for visual? No, factor max is 20. 
        // Wait, UI expects percent? 
        // Original code: score/100. 
        // New factors sum to 100. 
        // Income Stability Max 20. 20/20 * 100 = 100%. 
        // So we should scale them for display or just show raw?
        // UI code: style={{ width: `${f.score}%` }} -> Expects 0-100.
        // So we must scale them.
        // Income Max 20 -> * 5
        // Spending Max 20 -> * 5
        // Savings Max 15 -> / 15 * 100 approx * 6.66
        // EMI Max 15 -> * 6.66
        // Behavior Max 15 -> * 6.66
        // Emergency Max 15 -> * 6.66

        { label: 'Income Stability', score: Math.min(100, breakdown.factors.incomeStability * 5), icon: Briefcase, color: 'text-emerald-600', bg: 'bg-emerald-100' },
        { label: 'Spending Discipline', score: Math.min(100, breakdown.factors.spendingDiscipline * 5), icon: Target, color: 'text-blue-600', bg: 'bg-blue-100' },
        { label: 'Savings Buffer', score: Math.min(100, Math.round(breakdown.factors.savingsBuffer * 6.66)), icon: PiggyBank, color: 'text-amber-600', bg: 'bg-amber-100' },
        { label: 'EMI Risk', score: Math.min(100, Math.round(breakdown.factors.emiRisk * 6.66)), icon: AlertOctagon, color: 'text-red-600', bg: 'bg-red-100' },
        { label: 'Behavior Consistency', score: Math.min(100, Math.round(breakdown.factors.behaviorConsistency * 6.66)), icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-100' },
        { label: 'Emergency Ready', score: Math.min(100, Math.round(breakdown.factors.emergencyReadiness * 6.66)), icon: ShieldCheck, color: 'text-indigo-600', bg: 'bg-indigo-100' },
    ];

    return (
        <div className="min-h-screen bg-[var(--finmate-bg)] pb-24">
            <header className="bg-white px-6 py-6 border-b border-stone-200 sticky top-0 z-10">
                <h1 className="text-xl font-bold text-[var(--finmate-primary)]">Living Credit Score</h1>
                <p className="text-sm text-stone-500">Your financial health, updated daily</p>
            </header>

            <div className="p-6 space-y-6">

                {/* Score Function */}
                <Card className="border-0 shadow-sm bg-white">
                    <CardContent className="pt-6">
                        <ScoreGauge score={breakdown.score} status={breakdown.status} />
                        <p className="text-center text-stone-600 px-4 pb-2">
                            "{breakdown.explanation}"
                        </p>
                    </CardContent>
                </Card>

                {/* Breakdown */}
                <h3 className="font-semibold text-stone-900 ml-1">Score Breakdown</h3>
                <div className="space-y-3">
                    {factors.map((f, i) => (
                        <div key={i} className="bg-white p-4 rounded-xl border border-stone-100 shadow-sm flex items-center gap-4">
                            <div className={`p-3 rounded-full ${f.bg} ${f.color}`}>
                                <f.icon className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                                <div className="flex justify-between mb-2">
                                    <span className="font-medium text-stone-900 text-sm">{f.label}</span>
                                    <span className="text-stone-500 text-sm font-semibold">{f.score}/100</span>
                                </div>
                                <div className="h-2 w-full bg-stone-100 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-1000 ${f.score > 80 ? 'bg-emerald-500' : f.score > 50 ? 'bg-amber-400' : 'bg-red-400'}`}
                                        style={{ width: `${f.score}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="bg-[var(--finmate-primary)]/5 p-4 rounded-xl text-xs text-stone-600 leading-relaxed border border-[var(--finmate-primary)]/10">
                    <p><strong>Note:</strong> This score is internal to Finmate and helps you qualify for future benefits. It is not shared with CIBIL.</p>
                </div>
            </div>

            <BottomNav />
        </div>
    );
}
