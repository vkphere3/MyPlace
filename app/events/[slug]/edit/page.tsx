import { serverComponentClient } from '@/lib/supabaseServer';
import EditEventForm from './EditEventForm';


export default async function EditEventPage({ params }: { params: { slug: string } }) {
    const supabase = serverComponentClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return <div className="max-w-3xl">Please sign in.</div>;


    const { data: event } = await supabase
        .from('events')
        .select('*')
        .eq('slug', params.slug)
        .single();
    if (!event) return <div className="max-w-3xl">Event not found.</div>;


    const { data: member } = await supabase
        .from('org_members')
        .select('role')
        .eq('org_id', event.org_id)
        .eq('user_id', user.id)
        .maybeSingle();
    const canEdit = !!member && ['owner', 'admin'].includes(member.role);
    if (!canEdit) return <div className="max-w-3xl">Not authorized to edit this event.</div>;


    return (
        <div className="max-w-3xl space-y-4">
            <h1 className="text-2xl font-bold">Edit Event</h1>
            <EditEventForm event={event} />
        </div>
    );
}