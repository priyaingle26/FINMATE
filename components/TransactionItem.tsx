import { Transaction } from '@/lib/store';
import { format } from 'date-fns';
import { ShoppingBag, Coffee, ArrowDownLeft, ArrowUpRight, Banknote, ShieldAlert } from 'lucide-react';

const CATEGORY_ICONS: Record<string, any> = {
    income: ArrowDownLeft,
    essential: ShoppingBag,
    want: Coffee,
    savings: Banknote,
    emi: ShieldAlert,
    unknown: ArrowUpRight
};

const CATEGORY_STYLES: Record<string, string> = {
    income: 'bg-emerald-100 text-emerald-700',
    essential: 'bg-blue-50 text-blue-700',
    want: 'bg-orange-50 text-orange-700',
    savings: 'bg-indigo-50 text-indigo-700',
    emi: 'bg-red-50 text-red-700',
    unknown: 'bg-stone-100 text-stone-600',
};

export default function TransactionItem({ transaction }: { transaction: Transaction }) {
    const Icon = CATEGORY_ICONS[transaction.category] || ArrowUpRight;
    const isCredit = transaction.type === 'credit';

    return (
        <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-stone-100 shadow-sm mb-3">
            <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-full ${CATEGORY_STYLES[transaction.category] || 'bg-stone-100'}`}>
                    <Icon className="h-5 w-5" />
                </div>
                <div>
                    <p className="font-semibold text-stone-900">{transaction.merchant}</p>
                    <p className="text-xs text-stone-500 capitalize">{transaction.category} • {format(new Date(transaction.date), 'MMM d, h:mm a')}</p>
                </div>
            </div>
            <div className="text-right">
                <p className={`font-bold ${isCredit ? 'text-emerald-600' : 'text-stone-900'}`}>
                    {isCredit ? '+' : '-'} ₹{transaction.amount.toLocaleString()}
                </p>
            </div>
        </div>
    );
}
