import { supabase } from './supabase';

function ensureSupabase() {
  return;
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

  console.debug('Supabase admin login user:', {
    id: data.user.id,
    email: data.user.email,
  });

  const { data: adminData, error: adminError } = await supabase
    .from('admins')
    .select('id, role')
    .eq('user_id', data.user.id)
    .limit(1);

  if (adminError) {
    throw mapSupabaseError(adminError);
  }

  console.debug('Supabase admin lookup result:', {
    userId: data.user.id,
    adminData,
  });

  if (!Array.isArray(adminData) || adminData.length === 0) {
    return {
      success: false,
      userId: data.user.id,
      message: `Your account is not enrolled as an admin. Signed-in user id: ${data.user.id}. Ensure the admins table has a row with this user_id in the same Supabase project.`,
    };
  }

  const adminRecord = adminData[0] as { id: string; role?: string };
  if (adminRecord.role !== 'super_admin') {
    return {
      success: false,
      userId: data.user.id,
      message: `Your account is enrolled in admins, but not as super_admin. Current role: ${adminRecord.role || 'none'}. Update the role to super_admin to enable admin access.`,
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

export async function adminAuthRegister(email: string, password: string) {
  const serviceEndpoint = '/api/admin/auth/register';
  let serviceErrorMessage: string | null = null;

  try {
    const response = await fetch(serviceEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const text = await response.text();
    let result: any = null;
    if (text) {
      try {
        result = JSON.parse(text);
      } catch {
        serviceErrorMessage = 'Admin registration service returned invalid JSON.';
      }
    }

    if (response.ok && result?.success) {
      return {
        success: true,
        user: {
          id: result.user?.id || '',
          email: result.user?.email || email,
          name: result.user?.name || email,
        },
        message: result.message || 'Admin account created successfully.',
        userId: result.user?.id || null,
        manualApprovalRequired: false,
      };
    }

    serviceErrorMessage = result?.error || result?.message || serviceErrorMessage || `Admin registration service failed with status ${response.status}.`;
  } catch (error) {
    serviceErrorMessage = error instanceof Error ? error.message : String(error);
  }

  ensureSupabase();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });

  if (error) {
    return {
      success: false,
      message: serviceErrorMessage
        ? `${serviceErrorMessage} Fallback signup error: ${error.message || 'Unable to create user.'}`
        : error.message || 'Admin registration failed.',
    };
  }

  if (!data.user) {
    return {
      success: false,
      message: serviceErrorMessage
        ? `${serviceErrorMessage} Fallback signup failed: no user created.`
        : 'Failed to create Supabase user. Please check your credentials.',
    };
  }

  return {
    success: true,
    user: {
      id: data.user.id,
      email: data.user.email || email,
      name: data.user.user_metadata?.full_name || data.user.email || email,
    },
    message: serviceErrorMessage
      ? `${serviceErrorMessage} User created by fallback signup. Add user_id to admins table with role='super_admin'.`
      : 'Supabase admin account created. Complete the admin approval step below.',
    userId: data.user.id,
    manualApprovalRequired: true,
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
    .select('id, role')
    .eq('user_id', userId)
    .eq('role', 'super_admin')
    .limit(1);

  if (adminError) {
    throw mapSupabaseError(adminError);
  }

  console.debug('Supabase admin restore lookup:', {
    userId,
    adminData,
  });

  return Array.isArray(adminData) && adminData.length > 0;
}
