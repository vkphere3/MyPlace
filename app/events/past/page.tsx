import EventCard from '../../components/EventCard';
import { serverComponentClient } from '@/lib/supabaseServer';


export const revalidate = 120;


export default async function PastEventsPage() {
    const supabase = serverComponentClient();
    const { data: events, error } = await supabase
        .from('events')
        .select('title, slug, city, venue_name, starts_at, status')
        .eq('status', 'published')
        .lt('starts_at', new Date().toISOString())
        .order('starts_at', { ascending: false })
        .limit(50);


    if (error) {
        return <div className="max-w-5xl mx-auto text-red-600">Failed to load events: {error.message}</div>;
    }


    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold">Past Events</h1>
            {!events?.length ? (
                <div className="rounded-2xl border bg-white p-6 text-gray-600">No past events.</div>
            ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {events!.map((e) => (
                        <EventCard
                            key={e.slug}
                            title={e.title}
                            slug={e.slug}
                            city={e.city}
                            venue_name={e.venue_name}
                            starts_at={e.starts_at}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}