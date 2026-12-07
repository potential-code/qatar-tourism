import type { AnalyticsAnswer } from '@shared/schemas/admin-ai'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { translateAnswer } from '@/services/ai-analytics.service'
import { useAsk } from '../queries/ai.queries'

export type Turn =
  | { id: string; role: 'user'; text: string }
  | {
      id: string
      role: 'assistant'
      answer: AnalyticsAnswer
      fresh: boolean
      /** The language the answer is written in (absent on threads saved before Arabic). */
      lang?: string
    }

const STORAGE_KEY = 'qta.ai-analytics.thread'

function load(): Turn[] {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    return (JSON.parse(raw) as Turn[]).map((t) =>
      t.role === 'assistant' ? { ...t, fresh: false } : t,
    )
  } catch {
    return []
  }
}

/**
 * The chat history for this browser tab (kept in sessionStorage so leaving the page and coming
 * back keeps the thread) and the answer selected for the results canvas.
 */
export function useConversation() {
  const [turns, setTurns] = useState<Turn[]>(load)
  const turnsRef = useRef(turns)
  turnsRef.current = turns
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const last = [...turns]
      .reverse()
      .find((t) => t.role === 'assistant' && t.answer.kind === 'answer')
    return last?.id ?? null
  })
  const { t, i18n } = useTranslation('analytics')
  const lang = i18n.language
  const ask = useAsk(lang)

  // After a language switch (or a reload in the other language), rewrite the answers already in
  // the thread in the active language: same question, id and time, figures from the same records.
  useEffect(() => {
    const current = turnsRef.current
    const stale = (turn: Turn) => turn.role === 'assistant' && (turn.lang ?? 'en') !== lang
    if (!current.some(stale)) return
    let cancelled = false
    Promise.all(
      current.map((turn) =>
        turn.role === 'assistant' && stale(turn)
          ? translateAnswer(turn.answer, lang).then(
              (answer): Turn => ({ ...turn, answer, fresh: false, lang }),
            )
          : turn,
      ),
    )
      .then((next) => {
        if (!cancelled) setTurns(next)
      })
      .catch(() => {
        // Keep the thread as it is; new questions are answered in the new language.
      })
    return () => {
      cancelled = true
    }
  }, [lang])

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(turns.slice(-40)))
    } catch {
      // Storage can be unavailable (private mode); the thread still works for this visit.
    }
  }, [turns])

  const send = useCallback(
    (text: string) => {
      const question = text.trim()
      if (!question || ask.isPending) return
      setTurns((t) => [...t, { id: crypto.randomUUID(), role: 'user', text: question }])
      ask.mutate(question, {
        onSuccess: (answer) => {
          setTurns((t) => [...t, { id: answer.id, role: 'assistant', answer, fresh: true, lang }])
          // Clarifications and refusals stay in the thread; the canvas keeps the last answer.
          if (answer.kind === 'answer') setSelectedId(answer.id)
        },
        onError: (error) =>
          toast.error(t('conversation.errorTitle'), {
            description: t('conversation.errorBody', {
              error: error instanceof Error ? error.message : t('conversation.networkError'),
            }),
          }),
      })
    },
    [ask, t, lang],
  )

  const reset = useCallback(() => {
    setTurns([])
    setSelectedId(null)
  }, [])

  const selected = turns.find(
    (t): t is Extract<Turn, { role: 'assistant' }> => t.role === 'assistant' && t.id === selectedId,
  )

  return {
    turns,
    send,
    reset,
    pending: ask.isPending,
    failedQuestion: ask.isError ? ask.variables : null,
    selected: selected?.answer ?? null,
    selectedFresh: selected?.fresh ?? false,
    select: setSelectedId,
    selectedId,
  }
}
