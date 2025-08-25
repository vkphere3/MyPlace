import { serverComponentClient } from '@/lib/supabaseServer';
import Link from 'next/link';
import RSVPBox from './rsvp-box';

export const revalidate = 60;

export default async function EventPage({ params }: { params: { slug: string } }) {
    const supabase = serverComponentClient();

    // Event
    const { data: event } = await supabase
        .from('events')
        .select('*')
        .eq('slug', params.slug)
        .single();
    if (!event) return <div className="max-w-3xl">Event not found.</div>;

    // Current user + canEdit
    const { data: { user } } = await supabase.auth.getUser();
    let canEdit = false;
    if (user) {
        const { data: member } = await supabase
            .from('org_members')
            .select('role')
            .eq('org_id', event.org_id)
            .eq('user_id', user.id)
            .maybeSingle();
        canEdit = !!member && ['owner', 'admin'].includes(member.role);
    }

    // Count
    const { count: attendeeCount } = await supabase
        .from('attendees')
        .select('*', { count: 'exact', head: true })
        .eq('event_id', event.id);

    // ✅ Preload the viewer's RSVP status
    let initialStatus: 'confirmed' | 'waitlisted' | '' = '';
    if (user) {
        const { data: existingAttendee } = await supabase
            .from('attendees')
            .select('id')
            .eq('event_id', event.id)
            .eq('user_id', user.id)
            .maybeSingle();
        if (existingAttendee) {
            initialStatus = 'confirmed';
        } else {
            const { data: existingWait } = await supabase
                .from('waitlist')
                .select('id')
                .eq('event_id', event.id)
                .eq('user_id', user.id)
                .maybeSingle();
            if (existingWait) initialStatus = 'waitlisted';
        }
    }

    return (
        <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
                <div className="flex items-start justify-between gap-3">
                    <h1 className="text-3xl font-bold">{event.title}</h1>
                    {canEdit && (
                        <Link
                            href={`/events/${params.slug}/edit`}
                            className="text-sm rounded-lg border px-3 py-1 hover:bg-gray-50"
                        >
                            Edit
                        </Link>
                    )}
                </div>
                <div className="text-gray-600">
                    {new Date(event.starts_at).toLocaleString()} · {event.venue_name}
                </div>
                <article
                    className="prose max-w-none"
                    dangerouslySetInnerHTML={{ __html: event.description || '' }}
                />
            </div>
            <div>
                <RSVPBox
                    eventId={event.id}
                    capacity={event.capacity}
                    attendeeCount={attendeeCount ?? 0}
                    isAuthed={!!user}
                    initialStatus={initialStatus}   // 👈 pass the real status
                />
            </div>
        </div>
    );
}
