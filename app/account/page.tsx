'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';


export default function AccountPage() {
    const [email, setEmail] = useState<string | null>(null);
    useEffect(() => { supabase.auth.getSession().then(({ data }) => setEmail(data.session?.user.email ?? null)); }, []);
    if (!email) return <div className="max-w-md mx-auto">Please <a className="underline" href="/auth">sign in</a>.</div>;
    return (
        <div className="max-w-md mx-auto space-y-3">
            <h1 className="text-2xl font-bold">Account</h1>
            <div className="text-gray-700">Signed in as <b>{email}</b></div>
            <ul className="list-disc pl-5 text-gray-700">
                <li>Manage your RSVPs (coming soon)</li>
                <li>Update profile (coming soon)</li>
            </ul>
        </div>
    );
}