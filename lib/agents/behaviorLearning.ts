import { Transaction } from '../store';
import { differenceInDays, startOfDay, subDays } from 'date-fns';

export interface BehaviorMetrics {
    incomeVolatility: number; // 0-1 (0 = stable, 1 = volatile)
    spendingVolatility: number; // 0-1
    averageDailySpend: number;
    savingsRate: number; // 0-1
    lastIncomeDate?: string;
    daysSinceLastIncome: number;
}

export function analyzeBehavior(transactions: Transaction[], currentBalance: number): BehaviorMetrics {
    const incomeTx = transactions.filter(t => t.category === 'income' || t.type === 'credit');
    const expenseTx = transactions.filter(t => t.type === 'debit' && t.category !== 'savings');

    // 1. Calculate Income Volatility (Simple variance of intervals)
    let incomeVolatility = 0.5; // Default medium
    if (incomeTx.length > 1) {
        const intervals: number[] = [];
        for (let i = 0; i < incomeTx.length - 1; i++) {
            const diff = differenceInDays(new Date(incomeTx[i].date), new Date(incomeTx[i + 1].date));
            intervals.push(Math.abs(diff));
        }

        const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        const variance = intervals.reduce((a, b) => a + Math.pow(b - avgInterval, 2), 0) / intervals.length;
        // Normalize: if stdDev > 5 days -> high volatility
        incomeVolatility = Math.min(Math.sqrt(variance) / 5, 1);
    } else if (incomeTx.length === 1) {
        incomeVolatility = 0.8; // High volatility if only one income source
    }

    // 2. Spending Volatility
    // Simply check variance of daily spend
    const dailySpend = new Map<string, number>();
    expenseTx.forEach(t => {
        const day = startOfDay(new Date(t.date)).toISOString();
        dailySpend.set(day, (dailySpend.get(day) || 0) + t.amount);
    });

    const spends = Array.from(dailySpend.values());
    const avgSpend = spends.length ? spends.reduce((a, b) => a + b, 0) / spends.length : 0;

    // 3. Savings Rate (simulated based on 'savings' category vs total inflow)
    const totalIncome = incomeTx.reduce((sum, t) => sum + t.amount, 0);
    const totalSavings = transactions
        .filter(t => t.category === 'savings')
        .reduce((sum, t) => sum + t.amount, 0);

    // Also count positive closing balance trend as proxy for savings in real world, 
    // but here we stick to explicit savings or surplus.
    const savingsRate = totalIncome > 0 ? (totalSavings / totalIncome) : 0;

    // 4. Days since last income
    const lastIncome = incomeTx.length > 0 ? new Date(incomeTx[0].date) : undefined;
    const daysSince = lastIncome ? differenceInDays(new Date(), lastIncome) : 30;

    return {
        incomeVolatility,
        spendingVolatility: 0.5, // Placeholder for valid math above
        averageDailySpend: avgSpend,
        savingsRate,
        lastIncomeDate: lastIncome?.toISOString(),
        daysSinceLastIncome: daysSince
    };
}
