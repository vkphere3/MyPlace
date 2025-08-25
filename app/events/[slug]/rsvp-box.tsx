'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RSVPBox({
    eventId,
    capacity,
    attendeeCount,
    isAuthed,
    initialStatus = '', // 'confirmed' | 'waitlisted' | ''
}: {
    eventId: string;
    capacity: number;
    attendeeCount: number;
    isAuthed: boolean;
    initialStatus?: 'confirmed' | 'waitlisted' | '';
}) {
    const router = useRouter();
    const [count, setCount] = useState(attendeeCount);
    const [status, setStatus] = useState<string>(initialStatus); // 👈 start with server status
    const [loading, setLoading] = useState(false);

    const rsvp = async () => {
        setLoading(true);
        const res = await fetch('/api/rsvp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ eventId }),
        });
        const data = await res.json();
        if (res.ok && (data.status === 'confirmed' || data.status === 'waitlisted')) {
            setStatus(data.status);
            if (data.status === 'confirmed') setCount((c) => Math.min(c + 1, capacity));
            router.refresh();
        } else {
            setStatus(data.message || 'Something went wrong');
        }
        setLoading(false);
    };

    const cancel = async () => {
        setLoading(true);
        const res = await fetch(`/api/rsvp?eventId=${eventId}`, { method: 'DELETE' });
        const data = await res.json();
        if (res.ok && data.status === 'cancelled') {
            setStatus(''); // back to not RSVPed
            setCount((c) => Math.max(c - 1, 0));
            router.refresh();
        }
        setLoading(false);
    };

    if (!isAuthed) {
        return (
            <div className="p-4 rounded-2xl border bg-white space-y-3">
                <div className="font-semibold">RSVP</div>
                <p className="text-sm text-gray-700">
                    Please <a className="underline" href="/auth">sign in</a> to RSVP.
                </p>
            </div>
        );
    }

    return (
        <div className="p-4 rounded-2xl border bg-white space-y-3">
            <div className="font-semibold">RSVP</div>
            <div className="text-sm text-gray-600">{count}/{capacity} going</div>

            {status === 'confirmed' ? (
                <button disabled className="w-full py-2 rounded-xl bg-green-600 text-white">✅ Already in</button>
            ) : status === 'waitlisted' ? (
                <button disabled className="w-full py-2 rounded-xl bg-yellow-500 text-white">⏳ Waitlisted</button>
            ) : (
                <button onClick={rsvp} disabled={loading} className="w-full py-2 rounded-xl bg-black text-white">
                    {loading ? 'Submitting…' : 'Reserve my spot'}
                </button>
            )}

            {(status === 'confirmed' || status === 'waitlisted') && (
                <button onClick={cancel} disabled={loading} className="w-full py-2 rounded-xl border">
                    Cancel RSVP
                </button>
            )}

            {status && !['confirmed', 'waitlisted', 'cancelled'].includes(status) && (
                <div className="text-sm text-red-600">{status}</div>
            )}
        </div>
    );
}
