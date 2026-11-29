import Link from 'next/link';

// Shown when the edit page calls notFound(), e.g. /admin/meetings/999/edit.
export default function EditMeetingNotFound() {
  return (
    <div className="mx-auto max-w-xl border border-rule bg-card p-8 text-center">
      <h1 className="text-2xl text-brown">Meeting not found</h1>
      <p className="mt-3 text-muted">There is no meeting with that ID. It may have been deleted.</p>
      <Link href="/meetings" className="mt-6 inline-block text-olive underline">
        Back to meetings
      </Link>
    </div>
  );
}
