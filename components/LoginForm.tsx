'use client';

import { useActionState } from 'react';
import { authenticate } from '@/lib/auth-actions';

const inputClass = 'mt-1 block w-full border border-rule bg-card px-3 py-2 text-ink';

export default function LoginForm() {
  const [errorMessage, formAction, pending] = useActionState(authenticate, undefined);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label htmlFor="email" className="block text-sm text-muted">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputClass} />
      </div>
      <div>
        <label htmlFor="password" className="block text-sm text-muted">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          minLength={6}
          required
          className={inputClass}
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full border border-olive bg-olive px-6 py-3 text-sm tracking-[0.15em] text-card uppercase transition-colors hover:bg-olive-dark disabled:opacity-60"
      >
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
      <div aria-live="polite" aria-atomic="true">
        {errorMessage ? <p className="text-sm text-danger">{errorMessage}</p> : null}
      </div>
    </form>
  );
}
