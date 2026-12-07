import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { countNoun } from '@/lib/format/labels'
import { useLocale } from '@/lib/format/useLocale'

/**
 * Pagination footer: 25 by default, 50 and 100 on request (brief §13). `noun` is the English
 * plural ("records", "accounts"); a `common:nouns` key is shown with its Arabic plural form.
 */
export function Pager({
  page,
  pageSize,
  total,
  onPage,
  onPageSize,
  noun = 'records',
}: {
  page: number
  pageSize: number
  total: number
  onPage: (page: number) => void
  onPageSize: (size: number) => void
  noun?: string
}) {
  const { t } = useTranslation()
  const locale = useLocale()
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1
  const to = Math.min(total, page * pageSize)
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-6 py-3 text-sm">
      <p className="text-muted-foreground" aria-live="polite">
        {t('pagination.range', {
          from: from.toLocaleString(locale),
          to: to.toLocaleString(locale),
          total: total.toLocaleString(locale),
          noun: countNoun(total, noun),
        })}
      </p>
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-muted-foreground">
          <span aria-hidden>{t('pagination.rowsPerPage')}</span>
          <Select value={String(pageSize)} onValueChange={(v) => onPageSize(Number(v))}>
            <SelectTrigger className="h-8 w-20 rounded-lg" aria-label={t('pagination.rowsPerPage')}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[25, 50, 100].map((n) => (
                <SelectItem key={n} value={String(n)}>
                  {n}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onPage(page - 1)}
          disabled={page <= 1}
          aria-label={t('pagination.previousPage')}
        >
          <ChevronLeft className="rtl:-scale-x-100" />
        </Button>
        <span className="tabular-nums">{t('pagination.pageOf', { page, pageCount: pages })}</span>
        <Button
          variant="outline"
          size="icon-sm"
          onClick={() => onPage(page + 1)}
          disabled={page >= pages}
          aria-label={t('pagination.nextPage')}
        >
          <ChevronRight className="rtl:-scale-x-100" />
        </Button>
      </div>
    </div>
  )
}
