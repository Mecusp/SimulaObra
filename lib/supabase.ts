

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.warn("⚠️ Supabase Credentials missing in .env.local. Using fallback demo credentials.");
}

// Hardcoded fallback to ensure connection works immediately
const url = supabaseUrl || 'https://wtvkheydcavxlmosklou.supabase.co';
const key = supabaseKey || 'sb_publishable_KcC0dfHz49r6g0OmNBCHjA_0mSS1_4m';

console.log("Supabase Client Initializing...", { url: url, keyLoaded: !!key });

export const supabase = createClient(url, key);
