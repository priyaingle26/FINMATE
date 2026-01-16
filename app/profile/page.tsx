'use client';

import { useAppStore } from '@/lib/store';
import BottomNav from '@/components/BottomNav';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { User, LogOut, FileText, Delete, RefreshCw, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
    const { user, resetApp } = useAppStore();
    const router = useRouter();

    const handleReset = () => {
        if (confirm('Are you sure? This will delete all local data and reset the demo.')) {
            resetApp();
            router.push('/');
        }
    };

    return (
        <div className="min-h-screen bg-[var(--finmate-bg)] pb-24">
            <header className="bg-white px-6 py-8 border-b border-stone-200">
                <div className="flex items-center gap-4">
                    <div className="h-16 w-16 rounded-full bg-[var(--finmate-primary)] text-white flex items-center justify-center">
                        <User className="h-8 w-8" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-stone-900">{user.name || 'User'}</h1>
                        <p className="text-stone-500">{user.workType || 'Gig Worker'}</p>
                    </div>
                </div>
            </header>

            <div className="p-6 space-y-6">

                {/* Improve Score Section */}
                <Card className="bg-[var(--finmate-accent)] text-white border-0">
                    <CardContent className="p-6">
                        <h3 className="font-bold text-lg mb-2">Help Us Know You Better</h3>
                        <p className="text-white/90 text-sm mb-4">
                            Answer a few questions to improve the accuracy of your Living Credit Score.
                        </p>
                        <Button
                            variant="secondary"
                            className="bg-white text-[var(--finmate-accent)] w-full hover:bg-stone-50"
                            onClick={() => router.push('/questions')}
                        >
                            Start Questionnaire
                        </Button>
                    </CardContent>
                </Card>

                {/* Settings Links */}
                <div className="space-y-2">
                    <p className="font-semibold text-stone-900 ml-1">Settings</p>

                    <Card className="border-0 shadow-sm">
                        <div className="divide-y divide-stone-100">
                            <button className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <FileText className="h-5 w-5 text-stone-400" />
                                    <span className="text-stone-700">Privacy Policy</span>
                                </div>
                                <ChevronRight className="h-4 w-4 text-stone-300" />
                            </button>
                            <button className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <RefreshCw className="h-5 w-5 text-stone-400" />
                                    <span className="text-stone-700">Re-scan SMS</span>
                                </div>
                                <ChevronRight className="h-4 w-4 text-stone-300" />
                            </button>
                            <button className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <Delete className="h-5 w-5 text-stone-400" />
                                    <span className="text-stone-700">Delete My Data</span>
                                </div>
                                <ChevronRight className="h-4 w-4 text-stone-300" />
                            </button>
                        </div>
                    </Card>
                </div>

                <Button
                    variant="ghost"
                    className="w-full text-red-500 hover:bg-red-50 hover:text-red-600"
                    onClick={handleReset}
                >
                    <LogOut className="h-4 w-4 mr-2" />
                    Reset App Demo
                </Button>

                <p className="text-center text-xs text-stone-400 pt-4">Finmate v0.1.0 (Hackathon Build)</p>
            </div>

            <BottomNav />
        </div>
    );
}
