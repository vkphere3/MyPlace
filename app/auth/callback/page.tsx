// app/auth/callback/page.tsx  (magic-link)  OR in your OTP verify handler
'use client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function CallbackPage() {
    const router = useRouter();

    useEffect(() => {
        const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
            if (session) {
                router.refresh();       // <— IMPORTANT
                router.replace('/account');
            }
        });

        // If already signed in (link clicked twice)
        supabase.auth.getSession().then(({ data }) => {
            if (data.session) {
                router.refresh();       // <— IMPORTANT
                router.replace('/account');
            }
        });

        return () => sub.subscription.unsubscribe();
    }, [router]);

    return <div className="max-w-md mx-auto">Completing sign in…</div>;
}
