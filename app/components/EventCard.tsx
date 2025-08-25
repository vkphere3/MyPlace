import Link from 'next/link';


export interface EventCardProps {
    title: string;
    slug: string;
    city: string;
    venue_name?: string | null;
    starts_at: string; // ISO
}


export default function EventCard({ title, slug, city, venue_name, starts_at }: EventCardProps) {
    const when = new Date(starts_at);
    const date = when.toLocaleString(undefined, {
        weekday: 'short', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    return (
        <Link href={`/events/${slug}`} className="block rounded-2xl border bg-white p-4 hover:shadow-sm transition">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <div className="text-sm text-gray-600">{date}</div>
                    <div className="text-sm text-gray-700">{city}{venue_name ? ` · ${venue_name}` : ''}</div>
                </div>
                <span className="text-sm text-gray-500">View →</span>
            </div>
        </Link>
    );
}