import { Transaction } from '../store';
import { RiskPrediction } from './riskPrediction';
import { differenceInDays, endOfMonth } from 'date-fns';

export interface DailyGuidance {
    safeToSpend: number;
    message: string;
    alertLevel: 'info' | 'warning' | 'critical' | 'success';
}

export function calculateDailyGuidance(
    balance: number,
    transactions: Transaction[],
    risk: RiskPrediction
): DailyGuidance {
    // 1. Identify Fixed Commitments (EMIs, known bills)
    // For demo, we estimate upcoming bills based on past month
    const estimatedCommitments = 2000; // Placeholder: Real logic would scan history for recurring

    // 2. Determine "Disposable" Balance
    // Reserve buffer based on risk
    let bufferPercent = 0.1; // 10% base
    if (risk.status === 'High Risk') bufferPercent = 0.3;
    if (risk.status === 'Watch') bufferPercent = 0.2;

    const protectedBuffer = balance * bufferPercent;
    const disposable = Math.max(0, balance - estimatedCommitments - protectedBuffer);

    // 3. Divide by days remaining in month (or next 7 days for gig workers)
    const today = new Date();
    const daysLeft = differenceInDays(endOfMonth(today), today) + 1;
    // For gig workers, we prioritize short-term survival (7 days) vs month end
    const horizon = Math.min(daysLeft, 7);

    const dailyLimit = Math.floor(disposable / horizon);

    // 4. Generate Message
    let message = `You can safely spend ₹${dailyLimit} today.`;
    let alertLevel: DailyGuidance['alertLevel'] = 'info';

    if (risk.status === 'High Risk') {
        message = `Budget tight. Limit spending to ₹${dailyLimit} for essentials only.`;
        alertLevel = 'critical';
    } else if (dailyLimit > 2000) {
        message = `Great job! You have ₹${dailyLimit} available for today.`;
        alertLevel = 'success';
    }

    return {
        safeToSpend: dailyLimit,
        message,
        alertLevel
    };
}
