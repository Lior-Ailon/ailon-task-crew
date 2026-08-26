import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'

const EXPORT_TABLES = ['leads', 'customers', 'projects', 'tasks'] as const

export const exportCoreData = createServerFn({ method: 'GET' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase, userId } = context
    const { data: adminRow, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId)
      .eq('role', 'admin')
      .maybeSingle()
    if (roleError) throw new Error(roleError.message)
    if (!adminRow) throw new Error('אין לך הרשאת מנהל לפעולה זו')

    const result: Record<string, any[]> = {}
    for (const table of EXPORT_TABLES) {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10000)
      if (error) throw new Error(`${table}: ${error.message}`)
      result[table] = data ?? []
    }
    return { exported_at: new Date().toISOString(), tables: result }
  })
