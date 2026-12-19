import { createClient } from '@supabase/supabase-js';

export const SUPABASE_URL = 'https://bjswpxhgrmwrigiyimsy.supabase.co';
export const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_-8O2XCVc5F2e8z3aOYPdUw_eejZyN7-';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
