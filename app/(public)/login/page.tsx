import type { Metadata } from 'next';
import LoginForm from '@/components/LoginForm';

export const metadata: Metadata = {
  title: 'Bishopric sign in',
  description: 'Sign in so the bishopric can plan and edit sacrament meetings.',
};

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-sm px-6 py-12">
      <h1 className="mb-2 text-3xl text-brown">Bishopric sign in</h1>
      <p className="mb-8 text-sm text-muted">Members of the bishopric can sign in to manage meetings.</p>
      <LoginForm />
    </div>
  );
}
