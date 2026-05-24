import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://vlgprazbskkqsciddsng.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZsZ3ByYXpic2trcXNjaWRkc25nIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1MTkyNzQsImV4cCI6MjA5NTA5NTI3NH0.A7u3INvKm90gclAfWnlSXKoAa4Jc6t0iEtoBHDITSr8'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
