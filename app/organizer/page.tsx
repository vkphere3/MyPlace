import Link from 'next/link';
import { serverComponentClient } from '@/lib/supabaseServer';


export default async function OrganizerHome() {
    const supabase = serverComponentClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return <div className="max-w-3xl">Please <a className="underline" href="/auth">sign in</a>.</div>;


    // Fetch orgs where user is admin/owner
    const { data: orgs } = await supabase
        .from('org_members')
        .select('role, organizations:org_id(id, name, slug)')
        .eq('user_id', user.id);


    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Organizer Console</h1>
            <div>
                <Link href="/organizer/new" className="inline-block rounded-xl bg-black text-white px-4 py-2">Create Event</Link>
            </div>
            <div className="space-y-3">
                <h2 className="font-semibold">Your Organizations</h2>
                <ul className="list-disc pl-5">
                    {orgs?.map((m: any) => (
                        <li key={m.organizations.id}>
                            <span className="font-medium">{m.organizations.name}</span> ({m.role}) — <span className="text-gray-600">{m.organizations.slug}</span>
                        </li>
                    ))}
                    {!orgs?.length && <li className="text-gray-600">No orgs yet. Ask an admin to add you to an organization.</li>}
                </ul>
            </div>
        </div>
    );
}