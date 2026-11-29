'use client';

import MeetingsError from '@/components/MeetingsError';

// Catches unexpected errors in the admin meetings routes, including a failed delete.
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <MeetingsError error={error} reset={reset} backHref="/meetings" />;
}
