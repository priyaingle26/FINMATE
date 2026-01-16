'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { MessageSquareText, Shield, Loader2, CheckCircle2 } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { DEMO_SMS_MESSAGES, processMessages } from '@/lib/agents/smsIngestion';
import { enrichTransactions } from '@/lib/agents/transactionIntelligence';
import { analyzeBehavior } from '@/lib/agents/behaviorLearning';
import { predictRisk } from '@/lib/agents/riskPrediction';
import { calculateDailyGuidance } from '@/lib/agents/decisionGuidance';
import { calculateLivingCreditScore } from '@/lib/agents/creditScore';

export default function SetupPage() {
    const router = useRouter();
    const { user, updateUser, addTransaction, updateFinancials } = useAppStore(); // Need user for score calc
    const [status, setStatus] = useState<'intro' | 'requesting' | 'scanning' | 'complete'>('intro');

    const handleGrantPermission = () => {
        setStatus('requesting');

        // Simulate Android System Dialog Delay
        setTimeout(() => {
            setStatus('scanning');
            startScanning();
        }, 1000);
    };

    const startScanning = async () => {
        // 1. Process Demo Messages
        // In real app, we would read from Cordova/Capacitor plugin here
        const messages = DEMO_SMS_MESSAGES.map(body => ({
            body,
            date: new Date().toISOString() // Simulating recent SMS
        }));

        // 2. Parse & Enrich
        const rawTransactions = processMessages(messages);
        const enrichedTransactions = enrichTransactions(rawTransactions);

        // 3. Save to Store
        enrichedTransactions.forEach(t => addTransaction(t));
        updateUser({ hasSmsPermission: true });

        // 4. Run Initial AI Analysis (Simulated "Thinking")
        await new Promise(resolve => setTimeout(resolve, 800)); // Delay for effect

        // Calculate initial Financial State
        const currentBalance = 4200; // Derived from last SMS in demo data

        const behavior = analyzeBehavior(enrichedTransactions, currentBalance);
        const risk = predictRisk(currentBalance, behavior);
        const guidance = calculateDailyGuidance(currentBalance, enrichedTransactions, risk);

        const initialFinancials = {
            balance: currentBalance,
            safeToSpend: guidance.safeToSpend,
            creditScore: 0, // Temp
            scoreStatus: 'Stable' as 'Stable',
            scoreTrend: 'Stable' as 'Stable',
            dailyLimit: guidance.safeToSpend
        };

        const scoreBreakdown = calculateLivingCreditScore(
            enrichedTransactions,
            user,
            initialFinancials
        );

        updateFinancials({
            ...initialFinancials,
            creditScore: scoreBreakdown.score,
            scoreStatus: scoreBreakdown.status,
            scoreTrend: 'Stable', // Initial state
        });

        setStatus('complete');
    };



    const handleContinue = () => {
        updateUser({ onboardingCompleted: true });
        router.push('/dashboard');
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[var(--finmate-bg)] p-6">
            <div className="w-full max-w-md">
                <Card className="border-0 shadow-lg overflow-hidden">
                    <div className="h-2 bg-[var(--finmate-primary)] w-full" />

                    <CardHeader className="text-center pb-2">
                        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
                            {status === 'intro' && <MessageSquareText className="h-8 w-8 text-[var(--finmate-primary)]" />}
                            {status === 'scanning' && <Loader2 className="h-8 w-8 text-[var(--finmate-primary)] animate-spin" />}
                            {status === 'complete' && <CheckCircle2 className="h-8 w-8 text-[var(--finmate-primary)]" />}
                            {status === 'requesting' && <Shield className="h-8 w-8 text-[var(--finmate-primary)] animate-pulse" />}
                        </div>
                        <CardTitle className="text-xl">
                            {status === 'intro' && "Connect Transaction SMS"}
                            {status === 'requesting' && "Verifying Security..."}
                            {status === 'scanning' && "Analyzing Past 90 Days..."}
                            {status === 'complete' && "Analysis Complete!"}
                        </CardTitle>
                    </CardHeader>

                    <CardContent className="text-center space-y-6 pt-4">
                        {status === 'intro' && (
                            <>
                                <p className="text-stone-600">
                                    Finmate needs to read your transaction alerts to automatically track your daily spend and build your credit score.
                                </p>
                                <div className="bg-emerald-50 p-4 rounded-xl text-left text-sm text-[var(--finmate-primary)] space-y-2 border border-emerald-100">
                                    <div className="flex items-start gap-2">
                                        <Shield className="h-4 w-4 mt-0.5 shrink-0" />
                                        <span>We <strong>only</strong> read transaction messages (Bank, UPI).</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <Shield className="h-4 w-4 mt-0.5 shrink-0" />
                                        <span><strong>No OTPs</strong> or personal messages are read.</span>
                                    </div>
                                </div>
                                <Button onClick={handleGrantPermission} className="w-full" size="lg">
                                    Allow SMS Access
                                </Button>
                            </>
                        )}

                        {status === 'scanning' && (
                            <div className="space-y-4 py-4">
                                <p className="text-stone-500 animate-pulse">Finding recurring expenses...</p>
                                <p className="text-stone-500 animate-pulse delay-75">Calculating income stability...</p>
                                <p className="text-stone-500 animate-pulse delay-150">Predicting safe spend limit...</p>
                            </div>
                        )}

                        {status === 'complete' && (
                            <div className="space-y-6 fade-in">
                                <p className="text-stone-600">
                                    We found <strong>5 transactions</strong> and have calculated your safe daily limit.
                                </p>
                                <Button onClick={handleContinue} className="w-full" size="lg">
                                    Go to Dashboard
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
