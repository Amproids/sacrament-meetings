'use client';

import Link from 'next/link';
import { useEffect } from 'react';

interface MeetingsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
  backHref: string;
}

/** Shared body for the meetings error.tsx files. */
export default function MeetingsError({ error, reset, backHref }: MeetingsErrorProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert" className="mx-auto max-w-xl border border-rule bg-card p-8 text-center">
      <h1 className="text-2xl text-brown">Something went wrong</h1>
      <p className="mt-3 text-muted">
        We couldn&apos;t load or change the meetings right now. Please try again in a moment.
      </p>
      <div className="mt-6 flex justify-center gap-6">
        <button
          type="button"
          onClick={() => reset()}
          className="border border-olive bg-olive px-5 py-2 text-sm tracking-[0.15em] text-card uppercase transition-colors hover:bg-olive-dark"
        >
          Try again
        </button>
        <Link href={backHref} className="self-center text-olive underline">
          Back to meetings
        </Link>
      </div>
    </div>
  );
}
