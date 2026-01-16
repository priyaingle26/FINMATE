'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ShieldCheck, TrendingUp, PiggyBank } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const SLIDES = [
    {
        id: 1,
        title: "Track Money, Automatically",
        description: "Finmate reads your transaction SMS to help you understand your spending. No manual entry needed.",
        icon: <ShieldCheck className="h-24 w-24 text-[var(--finmate-primary)]" />,
    },
    {
        id: 2,
        title: "Know Safe-to-Spend",
        description: "We calculate exactly how much you can safely spend today without running out of money later.",
        icon: <PiggyBank className="h-24 w-24 text-[var(--finmate-accent)]" />,
    },
    {
        id: 3,
        title: "Build Your Living Score",
        description: "Improve your creditworthiness daily just by keeping your spending stable. Perfect for gig workers.",
        icon: <TrendingUp className="h-24 w-24 text-[var(--finmate-risk)]" />,
    },
];

export default function OnboardingPage() {
    const router = useRouter();
    const [currentSlide, setCurrentSlide] = useState(0);

    const handleNext = () => {
        if (currentSlide < SLIDES.length - 1) {
            setCurrentSlide(curr => curr + 1);
        } else {
            router.push('/auth');
        }
    };

    return (
        <div className="flex min-h-screen flex-col bg-[var(--finmate-bg)] text-stone-900">
            <main className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentSlide}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.3 }}
                        className="flex flex-col items-center space-y-6 max-w-sm"
                    >
                        <div className="mb-4 rounded-full bg-white p-8 shadow-sm ring-1 ring-stone-200">
                            {SLIDES[currentSlide].icon}
                        </div>
                        <h2 className="text-3xl font-bold text-[var(--finmate-primary)]">
                            {SLIDES[currentSlide].title}
                        </h2>
                        <p className="text-lg text-stone-600">
                            {SLIDES[currentSlide].description}
                        </p>
                    </motion.div>
                </AnimatePresence>

                {/* Indicators */}
                <div className="mt-12 flex space-x-2">
                    {SLIDES.map((_, idx) => (
                        <div
                            key={idx}
                            className={`h-2 rounded-full transition-all duration-300 ${idx === currentSlide ? 'w-8 bg-[var(--finmate-primary)]' : 'w-2 bg-stone-300'
                                }`}
                        />
                    ))}
                </div>
            </main>

            <footer className="p-6">
                <Button onClick={handleNext} className="w-full text-lg h-14" size="lg">
                    {currentSlide === SLIDES.length - 1 ? 'Get Started' : 'Next'}
                    <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
            </footer>
        </div>
    );
}
