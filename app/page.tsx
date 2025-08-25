import EventCard from './components/EventCard';
import { serverComponentClient } from '@/lib/supabaseServer';


export const revalidate = 30; // cache briefly; refreshes fast when navigating


export default async function HomePage() {
    const supabase = serverComponentClient();


    // Fetch upcoming published events, soonest first (limit 50 for MVP)
    const { data: events, error } = await supabase
        .from('events')
        .select('title, slug, city, venue_name, starts_at, status')
        .eq('status', 'published')
        .gte('starts_at', new Date().toISOString())
        .order('starts_at', { ascending: true })
        .limit(50);


    if (error) {
        return (
            <div className="max-w-5xl mx-auto">
                <h1 className="text-2xl font-bold mb-4">Upcoming Events</h1>
                <div className="rounded-xl border bg-white p-4 text-red-600">Failed to load events: {error.message}</div>
            </div>
        );
    }


    return (
        <div className="max-w-5xl mx-auto space-y-6">
            <div className="flex items-end justify-between gap-4">
                <h1 className="text-3xl font-bold">Upcoming Events</h1>
                <a href="/organizer/new" className="text-sm underline">Create an event</a>
            </div>


            {!events?.length ? (
                <div className="rounded-2xl border bg-white p-6 text-gray-600">
                    No upcoming events yet. <a href="/organizer/new" className="underline">Create one</a> or check back later.
                </div>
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


            <section className="pt-8 space-y-3">
                <h2 className="text-xl font-semibold">Past Events</h2>
                <a href="/events/past" className="text-sm underline">View past events →</a>
            </section>
        </div>
    );
}