import { ArrowLeft, ArrowRight, CheckCircle2, type LucideIcon } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export type UnitBlock = {
  key: string
  title: string
  icon: LucideIcon
  /** Finished: shown with a tick in the block list. */
  done: boolean
  content: ReactNode
}

/**
 * A unit made of learning blocks, shown one block at a time (for example C03: the video with its
 * transcript, then the questions). The block list on top shows where the learner is and lets them
 * jump back; Previous and Next move between blocks.
 */
export function UnitBlocks({ blocks, initial = 0 }: { blocks: UnitBlock[]; initial?: number }) {
  const { t } = useTranslation('learner')
  const [current, setCurrent] = useState(Math.min(Math.max(initial, 0), blocks.length - 1))
  const block = blocks[current]
  if (!block) return null
  const next = blocks[current + 1]
  const previous = blocks[current - 1]

  return (
    <section aria-label={t('learning.blocks.label')} className="flex flex-col gap-5">
      <nav aria-label={t('learning.blocks.nav')}>
        <ol className="flex flex-wrap gap-2">
          {blocks.map((b, i) => {
            const Icon = b.done ? CheckCircle2 : b.icon
            const active = i === current
            return (
              <li key={b.key}>
                <button
                  type="button"
                  onClick={() => setCurrent(i)}
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm transition-colors duration-200 focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none',
                    active
                      ? 'border-teal bg-teal text-white'
                      : 'border-teal/20 bg-white text-ink hover:bg-teal-mist/60',
                  )}
                >
                  <Icon
                    aria-hidden
                    className={cn('size-4', !active && (b.done ? 'text-teal' : 'text-teal/70'))}
                  />
                  <span className="text-xs opacity-80">
                    {t('learning.blocks.step', { n: i + 1, total: blocks.length })}
                  </span>
                  <span className="font-medium">{b.title}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </nav>

      <div key={block.key} className="flex flex-col gap-6">
        {block.content}
      </div>

      {blocks.length > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-teal/15 bg-teal-mist/40 p-3">
          {previous ? (
            <Button variant="ghost" onClick={() => setCurrent(current - 1)}>
              <ArrowLeft aria-hidden className="rtl:-scale-x-100" />
              {previous.title}
            </Button>
          ) : (
            <span />
          )}
          {next ? (
            <Button onClick={() => setCurrent(current + 1)}>
              {t('learning.blocks.next', { title: next.title })}
              <ArrowRight aria-hidden className="rtl:-scale-x-100" />
            </Button>
          ) : null}
        </div>
      ) : null}
    </section>
  )
}
