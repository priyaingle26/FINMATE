import { Transaction, UserProfile, FinancialState } from '../store';

export interface ScoreBreakdown {
    score: number; // 0-100
    status: 'Stable' | 'Watch' | 'High Risk';
    trend: 'Improving' | 'Declining' | 'Stable';
    factors: {
        incomeStability: number;
        spendingDiscipline: number;
        savingsBuffer: number;
        emiRisk: number;
        behaviorConsistency: number;
        emergencyReadiness: number;
    };
    explanation: string;
}

export function calculateLivingCreditScore(
    transactions: Transaction[],
    user: UserProfile,
    financials: FinancialState
): ScoreBreakdown {

    // --- 1. INCOME STABILITY SCORE (Max 20) ---
    // Rule: Regular credits? Variablity?
    // Simplified: Check for credits > 5000 in last 30 days.
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const recentCredits = transactions.filter(t =>
        t.type === 'credit' &&
        t.amount > 500 && // Filter small refunds
        new Date(t.date) >= thirtyDaysAgo
    );

    let incomeStability = 0;
    if (recentCredits.length >= 1) incomeStability = 10;
    if (recentCredits.length >= 2) incomeStability = 15;
    if (recentCredits.length >= 4) incomeStability = 20; // Weekly gig worker ideal

    // Penalty for no credits
    if (recentCredits.length === 0) incomeStability = 0;


    // --- 2. SPENDING DISCIPLINE SCORE (Max 20) ---
    // Rule: Spend < Safe Limit? Spikes?
    // We compare daily spend avg to income/safe spend
    const recentDebits = transactions.filter(t =>
        t.type === 'debit' &&
        new Date(t.date) >= thirtyDaysAgo
    );
    const totalSpent = recentDebits.reduce((sum, t) => sum + t.amount, 0);
    const dailyAvgSpend = totalSpent / 30;

    // Allowable daily spend approx (Income / 30 * 0.7) or SafeToSpend baseline
    const estimatedDailyLimit = financials.safeToSpend > 0 ? financials.safeToSpend : 1000;

    let spendingDiscipline = 20;
    if (dailyAvgSpend > estimatedDailyLimit * 1.5) spendingDiscipline = 5;
    else if (dailyAvgSpend > estimatedDailyLimit) spendingDiscipline = 10;
    else if (dailyAvgSpend > estimatedDailyLimit * 0.8) spendingDiscipline = 15;


    // --- 3. SAVINGS BUFFER SCORE (Max 15) ---
    // Rule: Balance coverage for days. Assuming min survival needs = 500/day
    // Buffer = Balance / 500
    const survivalDays = financials.balance / 500;
    let savingsBuffer = 0;
    if (survivalDays > 30) savingsBuffer = 15;
    else if (survivalDays > 15) savingsBuffer = 10;
    else if (survivalDays > 7) savingsBuffer = 5;
    else savingsBuffer = 0;


    // --- 4. EMI RISK EXPOSURE (Max 15) ---
    // Rule: Detected EMIs vs Income.
    const emiTxns = transactions.filter(t => t.category === 'emi');
    const totalEmi = emiTxns.reduce((sum, t) => sum + t.amount, 0);
    // Estimate monthly income from credits
    const estimatedIncome = recentCredits.reduce((sum, t) => sum + t.amount, 0) || 10000; // Floor 10k

    const emiRatio = totalEmi / estimatedIncome;
    let emiRisk = 15;
    if (emiRatio > 0.5) emiRisk = 0;
    else if (emiRatio > 0.3) emiRisk = 5;
    else if (emiRatio > 0.1) emiRisk = 10;


    // --- 5. BEHAVIORAL CONSISTENCY (Max 15) ---
    // Rule: Stable trends. Penalty for recent spikes in "Want"
    const recentWants = transactions.filter(t =>
        t.category === 'want' &&
        new Date(t.date) >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
    );
    const wantsTotal = recentWants.reduce((sum, t) => sum + t.amount, 0);

    let behaviorConsistency = 15;
    if (wantsTotal > estimatedIncome * 0.3) behaviorConsistency = 5; // Spent 30% of income on wants in a week? Bad.
    else if (wantsTotal > estimatedIncome * 0.1) behaviorConsistency = 10;


    // --- 6. EMERGENCY READINESS (Max 15) ---
    // Rule: Balance > 5000 is minimal safety net
    let emergencyReadiness = 0;
    if (financials.balance > 20000) emergencyReadiness = 15;
    else if (financials.balance > 10000) emergencyReadiness = 10;
    else if (financials.balance > 5000) emergencyReadiness = 5;


    // --- FINAL CALCULATION ---
    let totalScore =
        incomeStability +
        spendingDiscipline +
        savingsBuffer +
        emiRisk +
        behaviorConsistency +
        emergencyReadiness;

    // Clamp
    totalScore = Math.max(0, Math.min(100, totalScore));

    // Status
    let status: ScoreBreakdown['status'] = 'Stable';
    if (totalScore < 50) status = 'High Risk';
    else if (totalScore < 80) status = 'Watch';

    // Trend (Basic comparison to previous)
    // In real app, we compare to stored historical score
    let trend: ScoreBreakdown['trend'] = 'Stable';
    if (totalScore > financials.creditScore) trend = 'Improving';
    else if (totalScore < financials.creditScore) trend = 'Declining';

    // Explanation
    let explanation = "Your financial health is stable.";
    if (status === 'High Risk') {
        if (savingsBuffer < 5) explanation = "Low balance is impacting your score. Try to save a buffer.";
        else if (spendingDiscipline < 10) explanation = "High spending recently has lowered your score.";
        else explanation = "Multiple factors are affecting your score. Review your spending.";
    } else if (status === 'Watch') {
        if (incomeStability < 10) explanation = "Irregular income detected. Try to maintain consistent inflows.";
        else if (behaviorConsistency < 10) explanation = "Recent discretionary spending was high.";
        else explanation = "You are doing okay, but watch your daily expenses.";
    } else {
        explanation = "Excellent! You are maintaining a healthy financial habit.";
    }

    return {
        score: totalScore,
        status,
        trend,
        factors: {
            incomeStability,
            spendingDiscipline,
            savingsBuffer,
            emiRisk,
            behaviorConsistency,
            emergencyReadiness
        },
        explanation
    };
}
