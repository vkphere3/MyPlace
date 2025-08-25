// app/api/rsvp/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { routeHandlerClient } from '@/lib/supabaseServer';

// POST: create RSVP (or waitlist if full)
export async function POST(req: NextRequest) {
    const supabase = routeHandlerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { eventId } = await req.json();
    if (!eventId) {
        return NextResponse.json({ message: 'Missing eventId' }, { status: 400 });
    }

    // ✅ Ensure a matching row exists in public.users
    await supabase
        .from('users')
        .upsert({ id: user.id, email: user.email ?? null })
        .select()
        .single();

    // fetch event & current attendee count
    const { data: event, error: evErr } = await supabase
        .from('events')
        .select('id, capacity')
        .eq('id', eventId)
        .single();

    if (evErr || !event) {
        return NextResponse.json({ message: 'Event not found' }, { status: 404 });
    }

    const { count: attendeeCount } = await supabase
        .from('attendees')
        .select('*', { count: 'exact', head: true })
        .eq('event_id', eventId);

    if ((attendeeCount ?? 0) < event.capacity) {
        const { error } = await supabase
            .from('attendees')
            .insert({ event_id: eventId, user_id: user.id });
        if (error) {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }
        return NextResponse.json({ status: 'confirmed' });
    } else {
        const { error } = await supabase
            .from('waitlist')
            .upsert({ event_id: eventId, user_id: user.id });
        if (error) {
            return NextResponse.json({ message: error.message }, { status: 400 });
        }
        return NextResponse.json({ status: 'waitlisted' });
    }
}

// DELETE: cancel RSVP and promote next waitlisted user
export async function DELETE(req: NextRequest) {
    const supabase = routeHandlerClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const eventId = searchParams.get('eventId');
    if (!eventId) {
        return NextResponse.json({ message: 'Missing eventId' }, { status: 400 });
    }

    // delete attendee (user’s own RSVP)
    const { error } = await supabase
        .from('attendees')
        .delete()
        .eq('event_id', eventId)
        .eq('user_id', user.id);

    if (error) {
        return NextResponse.json({ message: error.message }, { status: 400 });
    }

    // promote next from waitlist (FIFO)
    const { data: w } = await supabase
        .from('waitlist')
        .select('id,user_id')
        .eq('event_id', eventId)
        .order('created_at', { ascending: true })
        .limit(1);

    if (w && w.length) {
        await supabase.from('attendees').insert({ event_id: eventId, user_id: w[0].user_id });
        await supabase.from('waitlist').delete().eq('id', w[0].id);
    }

    return NextResponse.json({ status: 'cancelled' });
}
