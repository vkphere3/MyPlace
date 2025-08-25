import { ComponentProps } from 'react';
import { cn } from '@/lib/cn';


export default function Button({ className, ...props }: ComponentProps<'button'>) {
    return (
        <button {...props} className={cn('px-4 py-2 rounded-xl bg-black text-white hover:opacity-90', className)} />
    );
}