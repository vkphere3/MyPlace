'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import Link from 'next/link';


export default function AuthButton() {
    const [loading, setLoading] = useState(true);
    const [email, setEmail] = useState<string | null>(null);

    const router = useRouter();


    useEffect(() => {
        let mounted = true;
        (async () => {
            const { data } = await supabase.auth.getSession();
            if (mounted) setEmail(data.session?.user.email ?? null);
            supabase.auth.onAuthStateChange((_evt, session) => {
                setEmail(session?.user?.email ?? null);
            });
            setLoading(false);
        })();
        return () => { mounted = false; };
    }, []);


    if (loading) return <span className="text-sm text-gray-500">…</span>;
    if (!email) return <Link href="/auth" className="text-sm hover:underline">Sign in</Link>;
    return (
        <div className="flex items-center gap-3 text-sm">
            <Link href="/account" className="hover:underline">{email}</Link>
            <button
                onClick={async () => { await supabase.auth.signOut(); router.refresh(); }}
                className="rounded-lg border px-2 py-1 hover:bg-gray-50"
            >Sign out</button>
        </div>
    );
}