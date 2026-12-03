import { logOut } from '@/lib/auth-actions';

export default function SignOutButton() {
  return (
    <form action={logOut}>
      <button type="submit" className="text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
        Sign out
      </button>
    </form>
  );
}
