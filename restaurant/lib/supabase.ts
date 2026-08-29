import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://vdzbodukoydoqzyvtmpd.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZkemJvZHVrb3lkb3F6eXZ0bXBkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUyNjc1NjgsImV4cCI6MjEwMDg0MzU2OH0.zvqyJlPocdMG-lHbktVA03ztIQ-OeKbgblEa3isfLrU';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
