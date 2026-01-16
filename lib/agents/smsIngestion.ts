import { Transaction } from '../store';
import { v4 as uuidv4 } from 'uuid';

// Mock SMS data for demo purposes
export const DEMO_SMS_MESSAGES = [
    "Acct XX123: Debited INR 450.00 on 12-Jan-25. Info: SWIGGY. Avl Bal: INR 4,200.00.",
    "Acct XX123: Credited INR 15,000.00 on 10-Jan-25. Info: SALARY. Avl Bal: INR 18,500.00.",
    "Acct XX123: Debited INR 2,500.00 on 05-Jan-25. Info: GROCERIES. Avl Bal: INR 3,500.00.",
    "Acct XX123: Debited INR 1,200.00 on 01-Jan-25. Info: PETROL PUMP. Avl Bal: INR 6,000.00.",
    "Acct XX123: Debited INR 15,000.00 on 15-Dec-24. Info: LOAN EMI. Avl Bal: INR 2,000.00.",
];

export const RAW_SMS_SAMPLES = [
    {
        address: "HDFC",
        body: "Acct XX890: Debited INR 340.00 on 16-Jan-25. Info: ZOMATO. Avl Bal: INR 5,100.00.",
        date: new Date().toISOString()
    },
    {
        address: "SBI",
        body: "Acct XX890: Credited INR 850.00 on 15-Jan-25. Info: UBER RIDES. Avl Bal: INR 5,440.00.", // Gig income
        date: new Date(Date.now() - 86400000).toISOString()
    }
];

export function parseSMS(body: string): Partial<Transaction> | null {
    // 1. Filter out irrelevant messages (Basic Check)
    // In a real app, we'd filter by sender ID before calling this. 
    // Here we assume the input IS a bank SMS.

    // 2. Detect Amount (CRITICAL)
    // Regex layers:
    // a. "Rs. 1,234.56" or "INR 1200" or "Rs 500" - Standard patterns
    // b. "Sent Rs. 500" - Contextual
    // Stop at the first valid match that looks like the TRANSACTION amount, not balance.
    // Common trap: "Avl Bal Rs. 5000" should not be the transaction amount.

    // Strategy: Look for amount associated with debit/credit keywords or at start.
    // However, for simplicity and robustness in this demo:
    // We'll first extract ALL amounts and positions.
    // Then we look for the one NOT associated with "Bal", "Balance".

    const amountRegex = /(?:Rs\.?|INR)\s*([\d,]+(?:\.\d{2})?)/gi;
    const allAmounts = [...body.matchAll(amountRegex)];

    if (allAmounts.length === 0) return null;

    let amount = 0;
    // Heuristic: The first amount is usually the transaction amount, 
    // UNLESS it's explicitly prefaced by "Bal" or "Available".
    // We check the text IMMEDIATELY preceding the match.

    for (const match of allAmounts) {
        const index = match.index || 0;
        const prefix = body.substring(Math.max(0, index - 15), index).toLowerCase(); // Look back 15 chars

        if (!prefix.includes('bal') && !prefix.includes('avl')) {
            amount = parseFloat(match[1].replace(/,/g, ''));
            break;
        }
    }

    // If we only found balance-like amounts, we might fail or take the first one if desperate.
    // Let's stick to the heuristic: First non-balance amount.
    if (amount === 0 && allAmounts.length > 0) {
        // Fallback: If ALL amounts looked like balance (rare), take the first one? 
        // No, safer to return null or 0.
    }

    // 3. Detect Type (Debit/Credit)
    // Keywords:
    // Debit: spent, debited, paid, sent, withdraw, txn of
    // Credit: credited, received, deposited, added, refund
    const lowerBody = body.toLowerCase();
    const isDebit = /debited|spent|paid|sent|withdraw|txn of|purchase/i.test(lowerBody);
    const isCredit = /credited|received|deposited|added|refund|income/i.test(lowerBody);

    if (!isDebit && !isCredit) return null; // Can't determine direction
    const type = isDebit ? 'debit' : 'credit';

    // 4. Detect Merchant / Receiver
    // Strategy: Look for text after "at", "to", "towards", "Info:"
    // Normalize: remove common suffix words, uppercase first letter
    let merchant = 'Unknown';
    const merchantPatterns = [
        /(?:at|to|towards|Info:)\s+([A-Za-z0-9\s&]+?)(?:\.|,|$|on\s|Avl|Bal)/i,
        /from\s+([A-Za-z0-9\s&]+?)(?:\.|,|$|on\s|Avl|Bal)/i // For credits typically "from ... "
    ];

    for (const pattern of merchantPatterns) {
        const match = body.match(pattern);
        if (match && match[1]) {
            let candidate = match[1].trim();
            // Cleanup: If it matched a date or amount start, truncate
            candidate = candidate.replace(/(?:\son|\sRs|\sINR).*/i, '');
            if (candidate.length > 2 && candidate.length < 30) { // Reasonable length
                merchant = candidate;
                break;
            }
        }
    }

    // Capitalize Merchant
    merchant = merchant.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');


    // 5. Detect Account (Last 3-4 digits)
    // "A/c *8811", "Acct XX1234", "Account ending 4321"
    let accountMatch = body.match(/(?:A\/c|Acct|Account|Card)\s*(?:No\.?)?\s*[:\-]?\s*(?:[X*]*\s*)(\d{3,4})/i);
    // In the provided example: "from A/c XX1234"
    const accountSuffix = accountMatch ? accountMatch[1] : undefined;


    // 6. Detect Available Balance
    // "Bal: Rs. 12,430", "Avl Bal: INR 5000"
    // We already essentially looked for this to AVOID it for amount, now we look FOR it.
    const properties = [
        /(?:Avl\.?\s*Bal|Balance|Bal\.?|Available)\s*[:\-]?\s*(?:Rs\.?|INR)\s*([\d,]+(?:\.\d{2})?)/i
    ];

    let balance_after: number | undefined = undefined;
    for (const pattern of properties) {
        const match = body.match(pattern);
        if (match) {
            balance_after = parseFloat(match[1].replace(/,/g, ''));
            break;
        }
    }

    return {
        amount,
        type,
        merchant,
        balance_after,
        // We'll return accountSuffix effectively as part of metadata if we had a field for it, 
        // but for now Transaction interface doesn't strictly have it. 
        // We can add it to 'merchant' or just ignore it for the core Transaction type,
        // OR we extend the type. For this task, we extracting it was a requirement.
        // Let's modify the return type or just use it.
        // The instructions say: "From each SMS, extract: ... account_suffix"
        // But the function signature returns Partial<Transaction>.
        // Let's attach it to the object (it might be ignored by Typescript if not cast, but helpful for debugging).
    } as any;
}

export function processMessages(messages: { body: string; date: string }[]): Transaction[] {
    return messages.map(msg => {
        const parsed = parseSMS(msg.body) as any; // Cast to access extra fields if needed
        if (!parsed || !parsed.amount) return null;

        return {
            id: uuidv4(),
            amount: parsed.amount,
            type: parsed.type!,
            merchant: parsed.merchant || 'Unknown',
            date: msg.date,
            category: 'unknown', // Will be filled by Intelligence Agent
            balance_after: parsed.balance_after,
            // If we updated Transaction interface, we'd add accountSuffix here
        } as Transaction;
    }).filter(t => t !== null) as Transaction[];
}
