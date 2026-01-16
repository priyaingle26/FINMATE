'use client';

import { motion } from 'framer-motion';

interface ScoreGaugeProps {
    score: number;
    status: string;
}

export default function ScoreGauge({ score, status }: ScoreGaugeProps) {
    // Calculate SVG arc
    // 0 to 180 degrees mapping
    const radius = 80;
    const circumference = Math.PI * radius; // Half circle
    const progress = (score / 100) * circumference;

    let color = '#2F6F5F'; // Primary
    if (status === 'Watch') color = '#D4A373'; // Accent
    if (status === 'High Risk') color = '#C75C5C'; // Risk

    return (
        <div className="relative flex flex-col items-center justify-center p-6">
            <svg className="w-52 h-32 overflow-visible" viewBox="0 0 200 100">
                {/* Background Track */}
                <path
                    d="M 20 100 A 80 80 0 0 1 180 100"
                    fill="none"
                    stroke="#E5E7EB"
                    strokeWidth="16"
                    strokeLinecap="round"
                />

                {/* Progress Arc */}
                <motion.path
                    d="M 20 100 A 80 80 0 0 1 180 100"
                    fill="none"
                    stroke={color}
                    strokeWidth="16"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference}
                    animate={{ strokeDashoffset: circumference - progress }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                />
            </svg>

            {/* Score Text */}
            <div className="absolute top-[60%] flex flex-col items-center">
                <motion.span
                    className="text-5xl font-bold text-stone-900"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                >
                    {score}
                </motion.span>
                <span className="text-sm font-medium text-stone-500 uppercase tracking-widest mt-1">
                    {status}
                </span>
            </div>
        </div>
    );
}
