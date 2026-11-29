'use client';

import MeetingsError from '@/components/MeetingsError';

// Catches unexpected errors (e.g. the database is down) in the /meetings routes.
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <MeetingsError error={error} reset={reset} backHref="/meetings" />;
}
