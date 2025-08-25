# RSVP Flow (No Payments)


## 0) Install helper package
```bash
pnpm add @supabase/auth-helpers-nextjs
```


## 1) Environment
Add to `.env.local` (get from Supabase Project Settings → API):
```
# For server-side Supabase client (secure; do NOT expose publicly)
SUPABASE_SERVICE_ROLE=YOUR_SERVICE_ROLE_KEY
```


## 2) DB migration
Run the SQL in `supabase/migrations/002_rsvp.sql` in the Supabase SQL editor.


## 3) RLS policies
The migration enables Row Level Security and basic policies so:
- signed-in users can create/cancel **their own** RSVPs.
- organizers (org member with role admin/owner) can read attendees for their events.


## 4) Pages
- Public event page: `/events/[slug]` with RSVP box
- Organizer attendees: `/organizer/attendees/[eventId]`


## 5) API
- `POST /api/rsvp` → create RSVP or waitlist (server checks capacity)
- `DELETE /api/rsvp` → cancel RSVP (frees a seat + promotes waitlist)