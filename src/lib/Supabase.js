import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://aadtzdmzkxdxuaagwzay.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFhZHR6ZG16a3hkeHVhYWd3emF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE4MDI2ODIsImV4cCI6MjA4NzM3ODY4Mn0.924ereXDhFGzjqJpiJpfOvYqOEkHPJVpOdNLrtBx3RI"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

