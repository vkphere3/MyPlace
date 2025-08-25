import { NextRequest, NextResponse } from 'next/server';
import { routeHandlerClient } from '@/lib/supabaseServer';
import { slugify } from '@/lib/slug';


export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
    try {
        const supabase = routeHandlerClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });


        const body = await req.json().catch(() => ({} as any));
        const allowed: any = {};


        if (typeof body.title === 'string' && body.title.trim()) allowed.title = body.title.trim();
        if (typeof body.city === 'string') allowed.city = body.city;
        if (typeof body.venue_name === 'string') allowed.venue_name = body.venue_name;
        if (typeof body.description === 'string') allowed.description = body.description;
        if (typeof body.starts_at === 'string' && body.starts_at) allowed.starts_at = body.starts_at;
        if (typeof body.ends_at === 'string' && body.ends_at) allowed.ends_at = body.ends_at;
        if (typeof body.capacity === 'number') allowed.capacity = Math.max(1, body.capacity);
        if (typeof body.status === 'string' && ['published', 'draft'].includes(body.status)) allowed.status = body.status;


        if (Object.keys(allowed).length === 0) {
            return NextResponse.json({ message: 'Nothing to update' }, { status: 400 });
        }


        // Fetch the event and check membership (fast path; RLS also enforces)
        const { data: ev } = await supabase
            .from('events')
            .select('id, org_id, slug')
            .eq('id', params.id)
            .single();
        if (!ev) return NextResponse.json({ message: 'Event not found' }, { status: 404 });


        const { data: member } = await supabase
            .from('org_members')
            .select('role')
            .eq('org_id', ev.org_id)
            .eq('user_id', user.id)
            .maybeSingle();
        const canEdit = !!member && ['owner', 'admin'].includes(member.role);
        if (!canEdit) return NextResponse.json({ message: 'Not authorized' }, { status: 403 });


        // If title updated, regenerate slug and ensure no collision in same org
        let newSlug = ev.slug;
        if (allowed.title) {
            const proposed = slugify(allowed.title);
            if (proposed && proposed !== ev.slug) {
                // Check collision
                const { data: exists } = await supabase
                    .from('events')
                    .select('id')
                    .eq('org_id', ev.org_id)
                    .eq('slug', proposed)
                    .maybeSingle();
                if (exists) {
                    return NextResponse.json({ message: 'Another event with a similar title exists' }, { status: 409 });
                }
                allowed.slug = proposed;
                newSlug = proposed;
            }
        }


        const { error } = await supabase
            .from('events')
            .update(allowed)
            .eq('id', ev.id);
        if (error) return NextResponse.json({ message: error.message }, { status: 400 });


        return NextResponse.json({ ok: true, slug: newSlug });
    } catch (err: any) {
        return NextResponse.json({ message: err?.message || 'Unexpected error' }, { status: 500 });
    }
}