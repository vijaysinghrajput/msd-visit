import { supabase } from "./supabaseClient";

export const authProvider = {
  login: async ({ email, password }: any) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { success: false, error: { name: "LoginError", message: error.message } };

      if (data?.user) {
        const { data: userProfile, error: profileError } = await supabase
          .from('users').select('*').eq('id', data.user.id).single();

        if (profileError) return { success: false, error: { name: "ProfileError", message: "User profile not found" } };
        if (!userProfile.is_active) return { success: false, error: { name: "Disabled", message: "Account disabled. Contact admin." } };

        localStorage.setItem('user', JSON.stringify(userProfile));
        return { success: true, redirectTo: "/dashboard" };
      }
      return { success: false, error: { name: "LoginError", message: "Login failed" } };
    } catch (err: any) {
      return { success: false, error: { name: "LoginError", message: err.message || "Login failed" } };
    }
  },

  logout: async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('user');
    return { success: true, redirectTo: "/login" };
  },

  check: async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) return { authenticated: true, success: true };
    return { authenticated: false, success: false, redirectTo: "/login" };
  },

  getIdentity: async () => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.id) return { id: user.id, name: user.name, email: user.email, role: user.role };
    return null;
  },
};
