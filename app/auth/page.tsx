'use client';
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';


export default function AuthPage() {
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);
    const [error, setError] = useState<string | null>(null);


    const sendLink = async () => {
        setError(null);
        if (!email) return setError('Please enter your email');
        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: {
                emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'}/auth/callback`,
            },
        });
        if (error) setError(error.message);
        else setSent(true);
    };


    return (
        <div className="max-w-md mx-auto space-y-4">
            <h1 className="text-2xl font-bold">Sign in</h1>
            <p className="text-gray-600">We’ll email you a secure sign-in link.</p>
            {!sent ? (
                <>
                    <input
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border rounded-lg p-2"
                    />
                    <button onClick={sendLink} className="w-full rounded-xl bg-black text-white py-2">Send magic link</button>
                    {error && <div className="text-red-600 text-sm">{error}</div>}
                </>
            ) : (
                <div className="rounded-lg border bg-white p-4">
                    <div className="font-medium">Check your inbox</div>
                    <div className="text-sm text-gray-600">We sent a sign-in link to <b>{email}</b>. Open it on this device.</div>
                </div>
            )}
        </div>
    );
}