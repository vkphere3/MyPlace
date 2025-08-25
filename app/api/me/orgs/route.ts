import { NextResponse } from 'next/server';
import { routeHandlerClient } from '@/lib/supabaseServer';


export async function GET() {
    const supabase = routeHandlerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ orgs: [] }, { status: 200 });


    const { data } = await supabase
        .from('org_members')
        .select('organizations:org_id(id,name,slug), role')
        .eq('user_id', user.id);


    const orgs = (data || []).map((row: any) => ({ id: row.organizations.id, name: row.organizations.name, slug: row.organizations.slug, role: row.role }));
    return NextResponse.json({ orgs });
}