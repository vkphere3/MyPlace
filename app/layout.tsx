import '../styles/globals.css';
import type { ReactNode } from 'react';
import Link from 'next/link';
import AuthButton from './components/AuthButton';


export const metadata = {
    title: 'Meetup Replica',
    description: 'Auth-enabled starter',
};


export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="en">
            <body className="min-h-dvh bg-gray-50 text-gray-900">
                <header className="sticky top-0 z-10 bg-white/70 backdrop-blur border-b">
                    <div className="mx-auto max-w-5xl px-4 py-3 flex items-center justify-between">
                        <Link href="/" className="font-semibold">Meetup Replica</Link>
                        <nav className="text-sm flex items-center gap-4">
                            <Link href="/api/health" className="hover:underline">Health</Link>
                            <AuthButton />
                        </nav>
                    </div>
                </header>
                <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
            </body>
        </html>
    );
}