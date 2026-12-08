import { createClient } from "@supabase/supabase-ts";

const supabaseUrl = "https://qtuorgdelnasydmbxzvp.supabase.co/rest/v1/";
const supabaseAnonKey = "sb_publishable_tWSmvcn8IimTp3HTuW7XMA_QYdBD8da";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

