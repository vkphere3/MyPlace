'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';


export default function EditEventForm({ event }: { event: any }) {
    const router = useRouter();
    const [form, setForm] = useState({
        title: event.title || '',
        city: event.city || '',
        venue_name: event.venue_name || '',
        description: event.description || '',
        starts_at: event.starts_at ? new Date(event.starts_at).toISOString().slice(0, 16) : '',
        ends_at: event.ends_at ? new Date(event.ends_at).toISOString().slice(0, 16) : '',
        capacity: event.capacity || 50,
        status: event.status || 'published',
    });
    const [msg, setMsg] = useState('');
    const [saving, setSaving] = useState(false);


    async function save() {
        setMsg('');
        setSaving(true);
        try {
            const res = await fetch(`/api/events/${event.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(form),
            });
            const contentType = res.headers.get('content-type') || '';
            const payload = contentType.includes('application/json')
                ? await res.json().catch(async () => ({ message: await res.text() }))
                : { message: await res.text() };


            if (!res.ok) {
                setMsg(payload?.message || `Failed (${res.status})`);
            } else {
                // Redirect to the (possibly new) slug
                const slug = payload?.slug || event.slug;
                router.replace(`/events/${slug}`);
                router.refresh();
            }
        } catch (e: any) {
            setMsg(e?.message || 'Network error');
        } finally {
            setSaving(false);
        }
    }


    return (
        <div className="space-y-3">
            <label className="block text-sm">Title</label>
            <input className="w-full border rounded p-2" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />


            <label className="block text-sm">City</label>
            <input className="w-full border rounded p-2" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })} />


            <label className="block text-sm">Venue</label>
            <input className="w-full border rounded p-2" value={form.venue_name} onChange={e => setForm({ ...form, venue_name: e.target.value })} />


            <label className="block text-sm">Starts at</label>
            <input type="datetime-local" className="w-full border rounded p-2" value={form.starts_at} onChange={e => setForm({ ...form, starts_at: e.target.value })} />


            <label className="block text-sm">Ends at</label>
            <input type="datetime-local" className="w-full border rounded p-2" value={form.ends_at} onChange={e => setForm({ ...form, ends_at: e.target.value })} />


            <label className="block text-sm">Capacity</label>
            <input type="number" min={1} className="w-full border rounded p-2" value={form.capacity} onChange={e => setForm({ ...form, capacity: Number(e.target.value) })} />


            <label className="block text-sm">Status</label>
            <select className="w-full border rounded p-2" value={form.status} onChange={e => setForm({ ...form, status: e.target.value as any })}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
            </select>


            <div className="flex items-center gap-3 pt-2">
                <button onClick={save} disabled={saving} className="rounded-xl bg-black text-white px-4 py-2">
                    {saving ? 'Saving…' : 'Save changes'}
                </button>
                {msg && <span className="text-sm text-red-600">{msg}</span>}
            </div>
        </div>
    );
}