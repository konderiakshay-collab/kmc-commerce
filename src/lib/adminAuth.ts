import { supabase, isSupabaseConfigured } from './supabase';

function ensureSupabase() {
  if (!isSupabaseConfigured) {
    throw new Error('Supabase client is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment.');
  }
}

function mapSupabaseError(error: any): Error {
  if (!error) return new Error('Unknown Supabase error');
  return new Error(error.message || error.details || 'Supabase request failed');
}

export async function adminAuthLogin(email: string, password: string) {
  ensureSupabase();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw mapSupabaseError(error);
  if (!data.user) {
    return { success: false, message: 'Unable to sign in as admin.' };
  }

  const { data: adminData, error: adminError } = await supabase
    .from('admins')
    .select('id')
    .eq('user_id', data.user.id)
    .limit(1);

  if (adminError) {
    throw mapSupabaseError(adminError);
  }

  if (!Array.isArray(adminData) || adminData.length === 0) {
    return {
      success: false,
      message: 'Your account is not enrolled as an admin. Contact support to enable admin access.',
    };
  }

  return {
    success: true,
    user: {
      id: data.user.id,
      email: data.user.email || '',
      name: data.user.user_metadata?.full_name || data.user.email || 'Admin',
    },
    message: 'Admin authentication successful.',
  };
}

export async function adminAuthLogout() {
  ensureSupabase();
  const { error } = await supabase.auth.signOut();
  if (error) throw mapSupabaseError(error);
  return { success: true };
}

export async function isCurrentUserAdmin() {
  ensureSupabase();
  const { data, error } = await supabase.auth.getSession();
  if (error) {
    throw mapSupabaseError(error);
  }

  const userId = data?.session?.user?.id;
  if (!userId) {
    return false;
  }

  const { data: adminData, error: adminError } = await supabase
    .from('admins')
    .select('id')
    .eq('user_id', userId)
    .limit(1);

  if (adminError) {
    throw mapSupabaseError(adminError);
  }

  return Array.isArray(adminData) && adminData.length > 0;
}
