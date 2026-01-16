import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { calculateLivingCreditScore } from './agents/creditScore';

// Types
export interface Transaction {
  id: string;
  amount: number;
  type: 'credit' | 'debit';
  merchant: string;
  date: string; // ISO string
  category: 'income' | 'essential' | 'want' | 'savings' | 'emi' | 'unknown';
  balance_after?: number;
}

export interface UserProfile {
  name: string;
  isGigWorker: boolean;
  workType: string;
  monthlyIncomeRange: string;
  hasSmsPermission: boolean;
  onboardingCompleted: boolean;
}

export interface FinancialState {
  balance: number;
  safeToSpend: number;
  creditScore: number;
  scoreStatus: 'Stable' | 'Watch' | 'High Risk';
  scoreTrend: 'Improving' | 'Declining' | 'Stable';
  dailyLimit: number;
}

interface AppState {
  user: UserProfile;
  transactions: Transaction[];
  financials: FinancialState;

  // Actions
  updateUser: (updates: Partial<UserProfile>) => void;
  addTransaction: (transaction: Transaction) => void;
  setTransactions: (transactions: Transaction[]) => void;
  updateFinancials: (updates: Partial<FinancialState>) => void;
  resetApp: () => void;
}

const INITIAL_USER: UserProfile = {
  name: '',
  isGigWorker: false,
  workType: '',
  monthlyIncomeRange: '',
  hasSmsPermission: false,
  onboardingCompleted: false,
};

const INITIAL_FINANCIALS: FinancialState = {
  balance: 0,
  safeToSpend: 0,
  creditScore: 700, // Start neutral
  scoreStatus: 'Stable',
  scoreTrend: 'Stable',
  dailyLimit: 0,
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      user: INITIAL_USER,
      transactions: [],
      financials: INITIAL_FINANCIALS,

      updateUser: (updates) =>
        set((state) => ({ user: { ...state.user, ...updates } })),

      addTransaction: (transaction) =>
        set((state) => {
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

          const allTransactions = [transaction, ...state.transactions].sort((a, b) =>
            new Date(b.date).getTime() - new Date(a.date).getTime()
          );

          // Calculate Living Credit Score
          const scoreResult = calculateLivingCreditScore(allTransactions, state.user, updatedFinancials);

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

      setTransactions: (transactions) =>
        set({ transactions }),

      updateFinancials: (updates) =>
        set((state) => ({ financials: { ...state.financials, ...updates } })),

      resetApp: () =>
        set({
          user: INITIAL_USER,
          transactions: [],
          financials: INITIAL_FINANCIALS
        }),
    }),
    {
      name: 'finmate-storage',
    }
  )
);
