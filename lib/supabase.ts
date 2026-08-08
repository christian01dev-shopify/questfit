import {createBrowserClient} from "@supabase/ssr";
const publicKey=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY||process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const hasSupabase=Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&publicKey);
export const supabase=hasSupabase?createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!,publicKey!):null;
