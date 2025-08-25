'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
export default function NewEventPage() {
    const router = useRouter();
    const [orgs, setOrgs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({
        orgId: '',
        title: '',
        city: 'Bengaluru',
        venue_name: '',
        description: '',
        starts_at: '',
        ends_at: '',
        capacity: 50,
        status: 'published',
    });
    const [msg, setMsg] = useState('');


    useEffect(() => {
        // Fetch orgs for current user
        (async () => {
            const res = await fetch('/api/me/orgs');
            const data = await res.json();
            setOrgs(data.orgs || []);
            setForm((f) => ({ ...f, orgId: data.orgs?.[0]?.id || '' }));
            setLoading(false);
        })();
    }, []);


    // app/organizer/new/page.tsx (replace submit() with this)
    async function submit() {
        setMsg('');
        if (!form.orgId || !form.title || !form.city || !form.starts_at || !form.ends_at) {
            setMsg('Please fill the required fields');
            return;
        }

        try {
            const res = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // ensure we send valid JSON
                body: JSON.stringify({
                    ...form,
                    // guard: some browsers send '' for datetime-local; convert to null or remove
                    starts_at: form.starts_at || null,
                    ends_at: form.ends_at || null,
                }),
            });

            // Try to parse JSON if present; otherwise fall back to text
            const contentType = res.headers.get('content-type') || '';
            const payload = contentType.includes('application/json')
                ? await res.json().catch(async () => ({ message: await res.text() }))
                : { message: await res.text() };

            if (!res.ok) {
                setMsg(payload?.message || `Failed (${res.status})`);
                return;
            }

            if (payload?.slug) {
                router.replace(`/events/${payload.slug}`);
            } else {
                setMsg('Event created, but server did not return a slug.');
            }
        } catch (e: any) {
            setMsg(e?.message || 'Network error');
        }
    }



    if (loading) return <div className="max-w-2xl">Loading…</div>;


    return (
        <div className="max-w-2xl space-y-4">
            <h1 className="text-2xl font-bold">Create Event</h1>


            <label className="block text-sm">Organization</label>
            <select
                className="w-full border rounded p-2"
                value={form.orgId}
                onChange={(e) => setForm({ ...form, orgId: e.target.value })}
            >
                {orgs.map((o: any) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                ))}
            </select>


            <label className="block text-sm mt-2">Title</label>
            <input className="w-full border rounded p-2" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />


            <label className="block text-sm mt-2">City</label>
            <input className="w-full border rounded p-2" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />


            <label className="block text-sm mt-2">Venue</label>
            <input className="w-full border rounded p-2" value={form.venue_name} onChange={e => setForm({ ...form, venue_name: e.target.value })} />


            <label className="block text-sm mt-2">Starts at</label>
            <input type="datetime-local" className="w-full border rounded p-2" value={form.starts_at} onChange={e => setForm({ ...form, starts_at: e.target.value })} />


            <label className="block text-sm mt-2">Ends at</label>
            <input type="datetime-local" className="w-full border rounded p-2" value={form.ends_at} onChange={e => setForm({ ...form, ends_at: e.target.value })} />


            <label className="block text-sm mt-2">Capacity</label>
            <input type="number" min={1} className="w-full border rounded p-2" value={form.capacity} onChange={e => setForm({ ...form, capacity: Number(e.target.value) })} />


            <label className="block text-sm mt-2">Description (HTML ok for MVP)</label>
            <textarea className="w-full border rounded p-2" rows={5} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />


            <div className="flex items-center gap-3">
                <button onClick={submit} className="rounded-xl bg-black text-white px-4 py-2">Create</button>
                {msg && <span className="text-sm text-red-600">{msg}</span>}
            </div>
        </div>
    );
}