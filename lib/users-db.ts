import { sql } from './meetings-db';

export interface User {
  id: number;
  name: string;
  email: string;
  password_hash: string;
}

export async function getUserByEmail(email: string): Promise<User | null> {
  const rows = (await sql`
    SELECT id, name, email, password_hash FROM users WHERE email = ${email.toLowerCase()}
  `) as User[];
  return rows[0] ?? null;
}
