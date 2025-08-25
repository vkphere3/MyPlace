// app/api/events/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { routeHandlerClient } from '@/lib/supabaseServer';
import { slugify } from '@/lib/slug';

export async function POST(req: NextRequest) {
    try {
        const supabase = routeHandlerClient();

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json().catch(() => ({} as any));
        const {
            orgId,
            title,
            city,
            venue_name,
            description = '',
            starts_at,
            ends_at,
            capacity = 50,
            status = 'published',
        } = body || {};

        if (!orgId || !title || !city || !starts_at || !ends_at) {
            return NextResponse.json({ message: 'Missing required fields' }, { status: 400 });
        }

        // quick membership check (RLS also guards)
        const { data: member } = await supabase
            .from('org_members')
            .select('role')
            .eq('org_id', orgId)
            .eq('user_id', user.id)
            .maybeSingle();

        if (!member || !['owner', 'admin'].includes(member.role)) {
            return NextResponse.json({ message: 'Not authorized for this org' }, { status: 403 });
        }

        const slug = slugify(title);

        const { data: exists } = await supabase
            .from('events')
            .select('id')
            .eq('org_id', orgId)
            .eq('slug', slug)
            .maybeSingle();

        if (exists) {
            return NextResponse.json(
                { message: 'An event with a similar title already exists in this org' },
                { status: 409 }
            );
        }

        const { data: inserted, error } = await supabase
            .from('events')
            .insert({
                org_id: orgId,
                title,
                slug,
                city,
                venue_name,
                description,
                starts_at,
                ends_at,
                capacity,
                status,
            })
            .select('id, slug')
            .single();

        if (error) {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }

        return NextResponse.json({ id: inserted.id, slug: inserted.slug }, { status: 201 });
    } catch (err: any) {
        // Always return JSON on unexpected errors
        return NextResponse.json(
            { message: err?.message || 'Unexpected error in /api/events' },
            { status: 500 }
        );
    }
}
