'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { ArrowRight, Smartphone, LockKeyhole } from 'lucide-react';
import { useAppStore } from '@/lib/store';

export default function AuthPage() {
    const router = useRouter();
    const { updateUser } = useAppStore();

    const [step, setStep] = useState<'phone' | 'otp'>('phone');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSendOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (phone.length < 10) return;

        setIsLoading(true);
        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);
            setStep('otp');
        }, 1500);
    };

    const handleVerifyOtp = async (e: React.FormEvent) => {
        e.preventDefault();
        if (otp.length < 4) return;

        setIsLoading(true);
        // Simulate Verification
        setTimeout(() => {
            updateUser({
                name: 'Gig Partner', // Default name
                workType: 'Delivery', // Default, will ask later
                isGigWorker: true
            });
            setIsLoading(false);
            router.push('/setup');
        }, 1500);
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--finmate-bg)] p-6">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-[var(--finmate-primary)]">
                        Welcome to Finmate
                    </h1>
                    <p className="mt-2 text-stone-600">
                        Login to start your financial freedom journey.
                    </p>
                </div>

                <Card className="border-0 shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-center text-xl">
                            {step === 'phone' ? 'Enter Mobile Number' : 'Verify OTP'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {step === 'phone' ? (
                            <form onSubmit={handleSendOtp} className="space-y-6">
                                <div className="relative">
                                    <Smartphone className="absolute left-3 top-3.5 h-5 w-5 text-stone-400" />
                                    <Input
                                        placeholder="98765 43210"
                                        className="pl-10 text-lg tracking-wider"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                                        type="tel"
                                        required
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    className="w-full"
                                    size="lg"
                                    isLoading={isLoading}
                                    disabled={phone.length < 10}
                                >
                                    Send OTP
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                                <p className="text-xs text-center text-stone-500">
                                    We will send a 4-digit code to verify your number.
                                </p>
                            </form>
                        ) : (
                            <form onSubmit={handleVerifyOtp} className="space-y-6">
                                <div className="relative">
                                    <LockKeyhole className="absolute left-3 top-3.5 h-5 w-5 text-stone-400" />
                                    <Input
                                        placeholder="Enter 0000"
                                        className="pl-10 text-lg tracking-[0.5em] text-center"
                                        value={otp}
                                        onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 4))}
                                        type="tel"
                                        autoFocus
                                        required
                                    />
                                </div>
                                <Button
                                    type="submit"
                                    className="w-full"
                                    size="lg"
                                    isLoading={isLoading}
                                    disabled={otp.length < 4}
                                >
                                    Verify & Continue
                                </Button>
                                <Button
                                    variant="ghost"
                                    type="button"
                                    onClick={() => setStep('phone')}
                                    className="w-full text-sm"
                                >
                                    Change Number
                                </Button>
                            </form>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
