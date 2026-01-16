import { Transaction } from '../store';

// Keywords for auto-classification
const CATEGORIES = {
    income: ['salary', 'credit', 'interest', 'refund', 'uber', 'zomato', 'swiggy', 'rapido', 'freelance'],
    essential: ['grocery', 'mart', 'supermarket', 'vegetable', 'milk', 'water', 'petrol', 'fuel', 'pump', 'pharmacy', 'medical', 'clinic', 'hospital', 'bill', 'electricity', 'recharge', 'wifi', 'broadband'],
    want: ['movie', 'cinema', 'netflix', 'amazon prime', 'restaurant', 'cafe', 'coffee', 'bar', 'club', 'spa', 'salon', 'game', 'bookmyshow'],
    savings: ['rd', 'fd', 'mutual fund', 'sip', 'zerodha', 'groww', 'ppf'],
    emi: ['loan', 'bajaj', 'muthoot', 'emi', 'finance', 'credit card payment', 'card payment']
};

export function classifyTransaction(transaction: Transaction): Transaction {
    const merchant = transaction.merchant.toLowerCase();

    // Default to unknown
    let category: Transaction['category'] = 'unknown';

    // Check credits first -> likely income
    if (transaction.type === 'credit') {
        category = 'income';
    } else {
        // Check keywords
        if (CATEGORIES.essential.some(k => merchant.includes(k))) category = 'essential';
        else if (CATEGORIES.want.some(k => merchant.includes(k))) category = 'want';
        else if (CATEGORIES.emi.some(k => merchant.includes(k))) category = 'emi';
        else if (CATEGORIES.savings.some(k => merchant.includes(k))) category = 'savings';
        else if (CATEGORIES.income.some(k => merchant.includes(k))) category = 'income'; // Fallback for credit-like debits (reversals) or gig payouts
        else category = 'want'; // Pessimistic default: Assume "Want" if unknown to encourage saving
    }

    return { ...transaction, category };
}

export function enrichTransactions(transactions: Transaction[]): Transaction[] {
    return transactions.map(classifyTransaction);
}
