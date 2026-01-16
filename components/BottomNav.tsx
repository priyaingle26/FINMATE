'use client';

import { usePathname, useRouter } from 'next/navigation';
import { LayoutGrid, ListOrdered, TrendingUp, User } from 'lucide-react';

export default function BottomNav() {
    const router = useRouter();
    const pathname = usePathname();

    const NAV_ITEMS = [
        { label: 'Home', icon: LayoutGrid, path: '/dashboard' },
        { label: 'History', icon: ListOrdered, path: '/transactions' },
        { label: 'Score', icon: TrendingUp, path: '/credit-score' },
        { label: 'Profile', icon: User, path: '/profile' },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-stone-200 bg-white shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="flex justify-around items-center h-16">
                {NAV_ITEMS.map((item) => {
                    const isActive = pathname === item.path;
                    return (
                        <button
                            key={item.path}
                            onClick={() => router.push(item.path)}
                            className="flex flex-col items-center justify-center w-full h-full space-y-1"
                        >
                            <item.icon
                                className={`h-6 w-6 transition-colors ${isActive ? 'text-[var(--finmate-primary)]' : 'text-stone-400'
                                    }`}
                            />
                            <span
                                className={`text-[10px] font-medium ${isActive ? 'text-[var(--finmate-primary)]' : 'text-stone-400'
                                    }`}
                            >
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
