// lib/supabaseServer.ts
import { cookies } from 'next/headers';
import {
    createServerComponentClient,
    createRouteHandlerClient,
} from '@supabase/auth-helpers-nextjs';

// For Server Components (e.g., app/.../page.tsx)
export function serverComponentClient() {
    return createServerComponentClient({
        cookies, // ✅ no headers here
    });
}

// For Route Handlers (e.g., app/api/**/route.ts)
export function routeHandlerClient() {
    return createRouteHandlerClient({
        cookies, // ✅ no headers here
    });
}
