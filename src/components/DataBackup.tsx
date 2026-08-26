import { useState } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { exportCoreData } from '@/lib/backup.functions'
import { Download, DatabaseBackup, Loader2 } from 'lucide-react'

const TABLE_LABELS: Record<string, string> = {
  leads: 'לידים',
  customers: 'לקוחות',
  projects: 'פרויקטים',
  tasks: 'משימות',
}

function download(filename: string, content: string, mime: string) {
  const blob = new Blob(['\uFEFF' + content], { type: `${mime};charset=utf-8` })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function toCsv(rows: any[]): string {
  if (!rows.length) return ''
  const cols = Array.from(new Set(rows.flatMap((r) => Object.keys(r))))
  const esc = (v: any) => {
    if (v === null || v === undefined) return ''
    const s = typeof v === 'object' ? JSON.stringify(v) : String(v)
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n')
}

export function DataBackup() {
  const exportFn = useServerFn(exportCoreData)
  const [busy, setBusy] = useState<'json' | 'csv' | null>(null)

  const run = async (format: 'json' | 'csv') => {
    setBusy(format)
    try {
      const res: any = await exportFn({})
      const stamp = new Date().toISOString().slice(0, 10)
      if (format === 'json') {
        download(`ailon-backup-${stamp}.json`, JSON.stringify(res, null, 2), 'application/json')
      } else {
        for (const [table, rows] of Object.entries(res.tables as Record<string, any[]>)) {
          if (!rows.length) continue
          download(`ailon-${table}-${stamp}.csv`, toCsv(rows), 'text/csv')
        }
      }
      const counts = Object.entries(res.tables as Record<string, any[]>)
        .map(([t, r]) => `${TABLE_LABELS[t] ?? t}: ${r.length}`)
        .join(' · ')
      toast.success(`הגיבוי הופק (${counts})`)
    } catch (e: any) {
      toast.error(e?.message ?? 'שגיאה בהפקת הגיבוי')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="rounded-lg border bg-card p-4 space-y-3">
      <div className="font-semibold flex items-center gap-2">
        <DatabaseBackup className="size-4" /> גיבוי נתונים
      </div>
      <p className="text-sm text-muted-foreground">
        ייצוא של הטבלאות המרכזיות (לידים, לקוחות, פרויקטים, משימות) לשמירה מחוץ למערכת. זמין למנהלים בלבד.
      </p>
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={busy !== null} onClick={() => run('json')}>
          {busy === 'json' ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
          ייצוא JSON
        </Button>
        <Button size="sm" variant="outline" disabled={busy !== null} onClick={() => run('csv')}>
          {busy === 'csv' ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
          ייצוא CSV
        </Button>
      </div>
    </div>
  )
}
