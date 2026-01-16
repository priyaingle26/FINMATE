import { BehaviorMetrics } from './behaviorLearning';

export type RiskStatus = 'Stable' | 'Watch' | 'High Risk';

export interface RiskPrediction {
    status: RiskStatus;
    shortfallProbability: number; // 0-100%
    predictedRunwayDays: number;
    explanation: string;
}

export function predictRisk(
    balance: number,
    behavior: BehaviorMetrics
): RiskPrediction {
    const { averageDailySpend, incomeVolatility, daysSinceLastIncome } = behavior;

    // 1. Calculate Runway
    // If avg spend is 0, avoid infinity
    const effectiveSpend = Math.max(averageDailySpend, 100); // assume min 100 rs spend
    const runwayDays = balance / effectiveSpend;

    // 2. Determine Risk
    let status: RiskStatus = 'Stable';
    let probability = 0;
    let explanation = "Your finances look stable.";

    // Logic: Gig workers need cash buffer.
    // If runway < 3 days -> High Risk
    // If runway < 7 days -> Watch
    // If income is volatile AND runway < 10 days -> Watch

    if (runwayDays < 3) {
        status = 'High Risk';
        probability = 90;
        explanation = "Critical: You have less than 3 days of runway left.";
    } else if (runwayDays < 7) {
        status = 'Watch';
        probability = 60;
        explanation = "Caution: Funds might run out this week.";
    } else if (incomeVolatility > 0.7 && runwayDays < 10) {
        status = 'Watch';
        probability = 50;
        explanation = "Income is irregular. Keep a tighter budget.";
    } else {
        probability = 10;
        explanation = "You have a comfortable safety buffer.";
    }

    return {
        status,
        shortfallProbability: probability,
        predictedRunwayDays: Math.floor(runwayDays),
        explanation
    };
}
