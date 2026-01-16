'use client';

import { useAppStore } from '@/lib/store';
import BottomNav from '@/components/BottomNav';
import TransactionItem from '@/components/TransactionItem';

export default function TransactionsPage() {
    const { transactions } = useAppStore();

    // Sort by date desc just in case
    const sorted = [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <div className="min-h-screen bg-[var(--finmate-bg)] pb-24">
            <header className="bg-white px-6 py-6 border-b border-stone-200 sticky top-0 z-10">
                <h1 className="text-xl font-bold text-[var(--finmate-primary)]">Your Wallet</h1>
                <p className="text-sm text-stone-500">Track every rupee automatically</p>
            </header>

            <div className="p-6">
                {sorted.length === 0 ? (
                    <div className="text-center py-20 text-stone-500">
                        <p>No transactions found.</p>
                        <p className="text-sm">Make sure you have granted SMS permissions.</p>
                    </div>
                ) : (
                    sorted.map(t => (
                        <TransactionItem key={t.id} transaction={t} />
                    ))
                )}
            </div>

            <BottomNav />
        </div>
    );
}
