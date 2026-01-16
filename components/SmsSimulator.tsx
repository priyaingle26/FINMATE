'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { parseSMS } from '@/lib/agents/smsIngestion';
import { classifyTransaction } from '@/lib/agents/transactionIntelligence';
import { useAppStore } from '@/lib/store';
import { v4 as uuidv4 } from 'uuid';
import { Play, RotateCcw } from 'lucide-react';

export default function SmsSimulator() {
    const [smsText, setSmsText] = useState('');
    const [lastParsed, setLastParsed] = useState<any>(null);
    const { addTransaction } = useAppStore();

    const handleProcess = () => {
        if (!smsText.trim()) return;

        // 1. Parse
        const parsed = parseSMS(smsText);
        setLastParsed(parsed);

        if (parsed && parsed.amount) {
            // 2. Classify (Agent Simulation)
            // We create a temp transaction to pass to classifier
            const tempTx: any = {
                id: uuidv4(),
                amount: parsed.amount,
                type: parsed.type,
                merchant: parsed.merchant || 'Unknown',
                date: new Date().toISOString(),
                category: 'unknown',
                balance_after: parsed.balance_after
            };

            const enriched = classifyTransaction(tempTx);

            // 3. Update Store
            addTransaction(enriched);
        }
    };

    const handleClear = () => {
        setSmsText('');
        setLastParsed(null);
    };

    return (
        <Card className="border-dashed border-2 border-stone-200 bg-stone-50/50">
            <CardHeader className="pb-2">
                <CardTitle className="text-sm uppercase tracking-wider text-stone-500 font-semibold">
                    Dev Tools: SMS Simulator
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                <textarea
                    className="w-full p-3 text-sm rounded-lg border border-stone-200 focus:ring-2 focus:ring-[var(--finmate-primary)] outline-none resize-none font-mono"
                    rows={4}
                    placeholder="Paste bank SMS here..."
                    value={smsText}
                    onChange={(e) => setSmsText(e.target.value)}
                />

                <div className="flex gap-2">
                    <button
                        onClick={handleProcess}
                        className="bg-stone-900 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-black transition-colors"
                    >
                        <Play className="h-4 w-4" />
                        Process SMS
                    </button>
                    <button
                        onClick={handleClear}
                        className="text-stone-500 hover:text-stone-800 px-4 py-2 text-sm font-medium flex items-center gap-2"
                    >
                        <RotateCcw className="h-4 w-4" />
                        Clear
                    </button>
                </div>

                {lastParsed && (
                    <div className="mt-4 p-3 bg-white rounded-lg border border-stone-200 text-xs font-mono">
                        <p className={`font-bold mb-2 ${lastParsed.amount ? 'text-green-600' : 'text-red-500'}`}>
                            {lastParsed.amount ? '✓ Parsed Successfully' : '⚠ Parse Failed'}
                        </p>
                        <pre className="whitespace-pre-wrap text-stone-600">
                            {JSON.stringify(lastParsed, null, 2)}
                        </pre>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
