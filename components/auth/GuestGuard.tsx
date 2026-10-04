'use client';

import { useAuth } from '@/lib/state/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

export function GuestGuard({ children }: { children: React.ReactNode }) {
    const { isLoggedIn, isLoading } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const shouldRedirect = !isLoading && isLoggedIn;

    useEffect(() => {
        if (shouldRedirect) {
            const redirect = searchParams.get('redirect') || '/dashboard';
            router.replace(redirect);
        }
    }, [router, searchParams, shouldRedirect]);

    if (isLoading || shouldRedirect) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-stone-50">
                <div className="text-center">
                    <div className="inline-block h-10 w-10 animate-spin rounded-full border-2 border-stone-300 border-t-transparent" />
                    <p className="mt-4 text-stone-500 text-sm font-semibold">Đang chuẩn bị...</p>
                </div>
            </div>
        );
    }

    if (!isLoggedIn) {
        return <>{children}</>;
    }

    return null;
}
