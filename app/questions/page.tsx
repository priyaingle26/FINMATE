'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { ArrowRight, Check } from 'lucide-react';

const QUESTIONS = [
    {
        id: 1,
        question: "Do you have any ongoing loan EMIs?",
        options: ["Yes", "No", "Sometimes (Credit Card)"]
    },
    {
        id: 2,
        question: "Do you save any money every month?",
        options: ["Yes, consistently", "Sometimes, if possible", "No, barely managing"]
    },
    {
        id: 3,
        question: "Do you have any emergency savings?",
        options: ["Yes (> ₹10k)", "Yes (< ₹10k)", "No"]
    },
    {
        id: 4,
        question: "Any big expense coming up in 2 weeks?",
        options: ["Yes", "No", "Maybe"]
    }
];

export default function QuestionsPage() {
    const router = useRouter();
    const [current, setCurrent] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>({});

    const handleSelect = (option: string) => {
        setAnswers(prev => ({ ...prev, [QUESTIONS[current].id]: option }));

        // Small delay for UX
        setTimeout(() => {
            if (current < QUESTIONS.length - 1) {
                setCurrent(c => c + 1);
            } else {
                // Submit
                router.push('/dashboard');
            }
        }, 300);
    };

    return (
        <div className="min-h-screen bg-[var(--finmate-bg)] flex flex-col p-6">
            <header className="mb-8 pt-4">
                <div className="h-1 bg-stone-200 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-[var(--finmate-primary)] transition-all duration-300"
                        style={{ width: `${((current + 1) / QUESTIONS.length) * 100}%` }}
                    />
                </div>
                <p className="text-right text-xs text-stone-500 mt-2">Question {current + 1} of {QUESTIONS.length}</p>
            </header>

            <main className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
                <h2 className="text-2xl font-bold text-[var(--finmate-primary)] mb-8 leading-relaxed">
                    {QUESTIONS[current].question}
                </h2>

                <div className="space-y-4">
                    {QUESTIONS[current].options.map((opt) => (
                        <button
                            key={opt}
                            onClick={() => handleSelect(opt)}
                            className={`w-full p-5 rounded-xl border-2 text-left font-medium text-lg transition-all
                                ${answers[QUESTIONS[current].id] === opt
                                    ? 'border-[var(--finmate-primary)] bg-emerald-50 text-[var(--finmate-primary)]'
                                    : 'border-white bg-white text-stone-700 hover:border-stone-200 shadow-sm'
                                }
                            `}
                        >
                            <div className="flex items-center justify-between">
                                {opt}
                                {answers[QUESTIONS[current].id] === opt && <Check className="h-5 w-5" />}
                            </div>
                        </button>
                    ))}
                </div>
            </main>

            <div className="py-6 text-center">
                <Button variant="ghost" className="text-stone-400" onClick={() => router.back()}>
                    Skip for now
                </Button>
            </div>
        </div>
    );
}
