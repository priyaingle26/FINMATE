module.exports = [
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[project]/lib/agents/creditScore.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "calculateLivingCreditScore",
    ()=>calculateLivingCreditScore
]);
function calculateLivingCreditScore(transactions, user, financials) {
    // --- 1. INCOME STABILITY SCORE (Max 20) ---
    // Rule: Regular credits? Variablity?
    // Simplified: Check for credits > 5000 in last 30 days.
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const recentCredits = transactions.filter((t)=>t.type === 'credit' && t.amount > 500 && // Filter small refunds
        new Date(t.date) >= thirtyDaysAgo);
    let incomeStability = 0;
    if (recentCredits.length >= 1) incomeStability = 10;
    if (recentCredits.length >= 2) incomeStability = 15;
    if (recentCredits.length >= 4) incomeStability = 20; // Weekly gig worker ideal
    // Penalty for no credits
    if (recentCredits.length === 0) incomeStability = 0;
    // --- 2. SPENDING DISCIPLINE SCORE (Max 20) ---
    // Rule: Spend < Safe Limit? Spikes?
    // We compare daily spend avg to income/safe spend
    const recentDebits = transactions.filter((t)=>t.type === 'debit' && new Date(t.date) >= thirtyDaysAgo);
    const totalSpent = recentDebits.reduce((sum, t)=>sum + t.amount, 0);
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
    const emiTxns = transactions.filter((t)=>t.category === 'emi');
    const totalEmi = emiTxns.reduce((sum, t)=>sum + t.amount, 0);
    // Estimate monthly income from credits
    const estimatedIncome = recentCredits.reduce((sum, t)=>sum + t.amount, 0) || 10000; // Floor 10k
    const emiRatio = totalEmi / estimatedIncome;
    let emiRisk = 15;
    if (emiRatio > 0.5) emiRisk = 0;
    else if (emiRatio > 0.3) emiRisk = 5;
    else if (emiRatio > 0.1) emiRisk = 10;
    // --- 5. BEHAVIORAL CONSISTENCY (Max 15) ---
    // Rule: Stable trends. Penalty for recent spikes in "Want"
    const recentWants = transactions.filter((t)=>t.category === 'want' && new Date(t.date) >= new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) // Last 7 days
    );
    const wantsTotal = recentWants.reduce((sum, t)=>sum + t.amount, 0);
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
    let totalScore = incomeStability + spendingDiscipline + savingsBuffer + emiRisk + behaviorConsistency + emergencyReadiness;
    // Clamp
    totalScore = Math.max(0, Math.min(100, totalScore));
    // Status
    let status = 'Stable';
    if (totalScore < 50) status = 'High Risk';
    else if (totalScore < 80) status = 'Watch';
    // Trend (Basic comparison to previous)
    // In real app, we compare to stored historical score
    let trend = 'Stable';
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
}),
"[project]/lib/store.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "useAppStore",
    ()=>useAppStore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/react.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/zustand/esm/middleware.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$agents$2f$creditScore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/agents/creditScore.ts [app-ssr] (ecmascript)");
;
;
;
const INITIAL_USER = {
    name: '',
    isGigWorker: false,
    workType: '',
    monthlyIncomeRange: '',
    hasSmsPermission: false,
    onboardingCompleted: false
};
const INITIAL_FINANCIALS = {
    balance: 0,
    safeToSpend: 0,
    creditScore: 700,
    scoreStatus: 'Stable',
    scoreTrend: 'Stable',
    dailyLimit: 0
};
const useAppStore = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$react$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["create"])()((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$zustand$2f$esm$2f$middleware$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["persist"])((set)=>({
        user: INITIAL_USER,
        transactions: [],
        financials: INITIAL_FINANCIALS,
        updateUser: (updates)=>set((state)=>({
                    user: {
                        ...state.user,
                        ...updates
                    }
                })),
        addTransaction: (transaction)=>set((state)=>{
                let newBalance = state.financials.balance;
                // Priority 1: Balance from SMS
                if (transaction.balance_after !== undefined) {
                    newBalance = transaction.balance_after;
                } else {
                    // Priority 2: Inferred (Fallback)
                    if (transaction.type === 'credit') {
                        newBalance += transaction.amount;
                    } else {
                        newBalance -= transaction.amount;
                    }
                }
                // Calculate Safe To Spend (Simple logic: 20% of balance, capped at 2000 for demo)
                const newSafeToSpend = Math.max(0, Math.floor(newBalance * 0.2));
                const updatedFinancials = {
                    ...state.financials,
                    balance: newBalance,
                    safeToSpend: newSafeToSpend
                };
                const allTransactions = [
                    transaction,
                    ...state.transactions
                ].sort((a, b)=>new Date(b.date).getTime() - new Date(a.date).getTime());
                // Calculate Living Credit Score
                const scoreResult = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$agents$2f$creditScore$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["calculateLivingCreditScore"])(allTransactions, state.user, updatedFinancials);
                return {
                    transactions: allTransactions,
                    financials: {
                        ...updatedFinancials,
                        creditScore: scoreResult.score,
                        scoreStatus: scoreResult.status,
                        scoreTrend: scoreResult.trend
                    }
                };
            }),
        setTransactions: (transactions)=>set({
                transactions
            }),
        updateFinancials: (updates)=>set((state)=>({
                    financials: {
                        ...state.financials,
                        ...updates
                    }
                })),
        resetApp: ()=>set({
                user: INITIAL_USER,
                transactions: [],
                financials: INITIAL_FINANCIALS
            })
    }), {
    name: 'finmate-storage'
}));
}),
"[project]/app/page.tsx [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "default",
    ()=>Home
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react-jsx-dev-runtime.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/server/route-modules/app-page/vendored/ssr/react.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/navigation.js [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$store$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/store.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/loader-circle.js [app-ssr] (ecmascript) <export default as Loader2>");
'use client';
;
;
;
;
;
function Home() {
    const router = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$navigation$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useRouter"])();
    const { user } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$store$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useAppStore"])();
    const [isClient, setIsClient] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useState"])(false);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        setIsClient(true);
    }, []);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["useEffect"])(()=>{
        if (!isClient) return;
        // Simulate simple splash delay
        const timer = setTimeout(()=>{
            if (user.onboardingCompleted) {
                router.push('/dashboard');
            } else {
                router.push('/onboarding');
            }
        }, 1500);
        return ()=>clearTimeout(timer);
    }, [
        isClient,
        user.onboardingCompleted,
        router
    ]);
    if (!isClient) return null; // Avoid hydration mismatch
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
        className: "flex min-h-screen flex-col items-center justify-center bg-[var(--finmate-primary)] text-white",
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
            className: "flex flex-col items-center space-y-4",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("h1", {
                    className: "text-4xl font-bold tracking-tight",
                    children: "Finmate"
                }, void 0, false, {
                    fileName: "[project]/app/page.tsx",
                    lineNumber: 37,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                    className: "text-stone-300",
                    children: "Your AI Financial Co-Pilot"
                }, void 0, false, {
                    fileName: "[project]/app/page.tsx",
                    lineNumber: 38,
                    columnNumber: 9
                }, this),
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$server$2f$route$2d$modules$2f$app$2d$page$2f$vendored$2f$ssr$2f$react$2d$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$loader$2d$circle$2e$js__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__$3c$export__default__as__Loader2$3e$__["Loader2"], {
                    className: "h-6 w-6 animate-spin text-[var(--finmate-accent)]"
                }, void 0, false, {
                    fileName: "[project]/app/page.tsx",
                    lineNumber: 39,
                    columnNumber: 9
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/app/page.tsx",
            lineNumber: 36,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/app/page.tsx",
        lineNumber: 35,
        columnNumber: 5
    }, this);
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__9bde413d._.js.map