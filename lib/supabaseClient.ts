import { createClient, isAuthSessionMissingError } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. Please check your .env.local file.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function signOutCurrentSession() {
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (!error) return;
  if (!isAuthSessionMissingError(error)) throw error;

  // getUser clears the stored session when Supabase confirms it is missing.
  const { error: userError } = await supabase.auth.getUser();
  if (userError && !isAuthSessionMissingError(userError)) throw userError;
  const { data, error: sessionError } = await supabase.auth.getSession();
  if (sessionError || data.session) throw sessionError ?? error;
}

export type User = {
  id: string;
  email?: string;
  user_metadata?: {
    name?: string;
  };
  created_at?: string;
};

export type Session = {
  user: User;
  access_token: string;
};

export const getCurrentUser = async (): Promise<User | null> => {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.user || null;
};

export const getCurrentSession = async (): Promise<Session | null> => {
  const { data: { session } } = await supabase.auth.getSession();
  return session as Session | null;
};

export const createClientWithToken = (token: string) => {
  return createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  });
};
