import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { DemoBadge, PageHeader, SimulatedTag } from '@/components/layout'
import { useConversation } from '../hooks/useConversation'
import { promptsQuery } from '../queries/ai.queries'
import { ConversationPanel } from './ConversationPanel'
import { ResultsCanvas } from './ResultsCanvas'

/** Brief §13: full-width conversational analytics workspace, read-only, labelled as a demo. */
export function AnalyticsWorkspace() {
  const { t, i18n } = useTranslation('analytics')
  const prompts = useQuery(promptsQuery(i18n.language))
  const conversation = useConversation()
  const list = prompts.data?.prompts ?? []

  return (
    <>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            {t('page.title')}
            <SimulatedTag label={t('page.assistant')} className="font-sans text-xs" />
          </span>
        }
        description={t('page.description')}
        breadcrumbs={[{ label: t('page.dashboard'), to: '/admin' }, { label: t('page.title') }]}
        actions={<DemoBadge compact />}
      />
      <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-start gap-6">
        <ConversationPanel
          turns={conversation.turns}
          prompts={list}
          pending={conversation.pending}
          failedQuestion={conversation.failedQuestion ?? null}
          selectedId={conversation.selectedId}
          onSend={conversation.send}
          onSelect={conversation.select}
          onReset={conversation.reset}
        />
        <ResultsCanvas
          answer={conversation.selected}
          prompts={list}
          onAsk={conversation.send}
          pending={conversation.pending}
        />
      </div>
    </>
  )
}
