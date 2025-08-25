import { serverComponentClient } from '../../../../lib/supabaseServer';


export default async function AttendeesPage({ params }: { params: { eventId: string } }) {
    const supabase = serverComponentClient();
    // require auth (organizer)
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return <div className="max-w-3xl">Please sign in.</div>;


    // basic guard: show if user is org admin on event's org
    const { data: event } = await supabase.from('events').select('id, org_id, title').eq('id', params.eventId).single();
    if (!event) return <div className="max-w-3xl">Event not found.</div>;


    const { data: isAdmin } = await supabase.from('org_members').select('role').eq('org_id', event.org_id).eq('user_id', user.id).single();
    if (!isAdmin || !['owner', 'admin'].includes(isAdmin.role)) return <div className="max-w-3xl">Not authorized.</div>;


    const { data: rows } = await supabase.from('attendees').select('id, user_id, created_at, checkin_at, users(email)').eq('event_id', event.id).order('created_at');


    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Attendees — {event.title}</h1>
            <table className="w-full text-sm border">
                <thead className="bg-gray-50">
                    <tr>
                        <th className="p-2 text-left">Email</th>
                        <th className="p-2 text-left">RSVP at</th>
                        <th className="p-2 text-left">Check-in</th>
                    </tr>
                </thead>
                <tbody>
                    {rows?.map((r: any) => (
                        <tr key={r.id} className="border-t">
                            <td className="p-2">{r.users?.email || r.user_id}</td>
                            <td className="p-2">{new Date(r.created_at).toLocaleString()}</td>
                            <td className="p-2">{r.checkin_at ? new Date(r.checkin_at).toLocaleString() : '-'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}