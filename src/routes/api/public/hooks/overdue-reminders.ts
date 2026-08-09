import { createFileRoute } from '@tanstack/react-router'
import { createClient } from '@supabase/supabase-js'

/**
 * Overdue follow-up reminders — invoked by pg_cron at 07:00 Israel time.
 * Sends one immediate team email per overdue lead/customer, deduped per day
 * via public.overdue_notifications (entity_type, entity_id, notified_on).
 */
export const Route = createFileRoute('/api/public/hooks/overdue-reminders')({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
        const serviceKey = process.env['SUPABASE_SERVICE_ROLE_KEY']
        if (!supabaseUrl || !serviceKey) {
          return Response.json({ error: 'Server configuration error' }, { status: 500 })
        }

        const apiKey = request.headers.get('apikey')
        if (!apiKey) return Response.json({ error: 'Unauthorized' }, { status: 401 })

        const supabase = createClient(supabaseUrl, serviceKey)
        const nowIso = new Date().toISOString()
        const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' })

        const [leadsRes, customersRes] = await Promise.all([
          supabase
            .from('leads')
            .select('id, name, next_follow_up_at, follow_up_note')
            .not('next_follow_up_at', 'is', null)
            .lt('next_follow_up_at', nowIso)
            .limit(200),
          supabase
            .from('customers')
            .select('id, name, next_follow_up_at, follow_up_note')
            .not('next_follow_up_at', 'is', null)
            .lt('next_follow_up_at', nowIso)
            .limit(200),
        ])

        const items = [
          ...((leadsRes.data ?? []) as any[]).map((x) => ({ ...x, entity_type: 'lead', label: 'ליד' })),
          ...((customersRes.data ?? []) as any[]).map((x) => ({ ...x, entity_type: 'customer', label: 'לקוח' })),
        ]

        let sent = 0
        for (const item of items) {
          const { error: claimError } = await supabase
            .from('overdue_notifications')
            .insert({ entity_type: item.entity_type, entity_id: item.id, notified_on: today } as any)
          if (claimError) continue // already notified today (unique constraint)

          const res = await fetch(new URL('/lovable/email/transactional/send', request.url).toString(), {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${serviceKey}`,
            },
            body: JSON.stringify({
              templateName: 'entity-update',
              recipientEmail: 'Ailon-Team@ailon-task.com',
              idempotencyKey: `overdue-${item.entity_type}-${item.id}-${today}`,
              templateData: {
                entityLabel: item.label,
                action: 'מעקב באיחור',
                title: item.name ?? '—',
                fields: [
                  {
                    label: 'מועד מעקב',
                    value: new Date(item.next_follow_up_at).toLocaleDateString('he-IL', {
                      timeZone: 'Asia/Jerusalem',
                    }),
                  },
                  ...(item.follow_up_note ? [{ label: 'הערה', value: String(item.follow_up_note) }] : []),
                ],
                actor: 'מערכת',
              },
            }),
          })
          if (res.ok) sent++
          else console.error('overdue-reminders: send failed', await res.text())
        }

        return Response.json({ success: true, candidates: items.length, sent })
      },
    },
  },
})
