import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'

// Custom storage adapter that uses cookies
class CookieStorage {
  getItem(key: string): string | null {
    if (typeof document === 'undefined') return null
    const name = key + '='
    const decodedCookie = decodeURIComponent(document.cookie)
    const cookieArray = decodedCookie.split(';')
    for (let cookie of cookieArray) {
      cookie = cookie.trim()
      if (cookie.indexOf(name) === 0) {
        return cookie.substring(name.length)
      }
    }
    return null
  }

  setItem(key: string, value: string): void {
    if (typeof document === 'undefined') return
    document.cookie = `${key}=${encodeURIComponent(value)}; path=/; SameSite=Lax; Secure`
  }

  removeItem(key: string): void {
    if (typeof document === 'undefined') return
    document.cookie = `${key}=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;`
  }
}

const storage = typeof window !== 'undefined' ? new CookieStorage() : undefined

export const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: storage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
)