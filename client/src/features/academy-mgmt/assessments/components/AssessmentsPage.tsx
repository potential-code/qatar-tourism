import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { DemoSettingsNote } from '@/components/layout'
import { Reveal } from '@/components/motion/Reveal'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ManagePage } from '../../hub/components/ManagePage'
import { Panel } from '../../hub/components/Panel'
import { AssessmentBuilder } from './AssessmentBuilder'
import { AttemptsTab } from './AttemptsTab'
import { QuestionBank } from './QuestionBank'
import { Rubrics } from './Rubrics'

const TABS = [
  { value: 'banks' },
  { value: 'builder' },
  { value: 'attempts' },
  { value: 'rubrics' },
] as const

/**
 * Academy Management, Assessments (SPEC §6): bilingual question banks, the rule builder for the
 * pre and post assessments, and every attempt with its snapshot. Assignments and role-play stay
 * separately scored activities with their own rubrics.
 */
export function AssessmentsPage() {
  const { t } = useTranslation('integrations')
  const [tab, setTab] = useState<(typeof TABS)[number]['value']>('banks')
  return (
    <ManagePage
      title={t('assess.page.title')}
      description={t('assess.page.description')}
      actions={<DemoSettingsNote />}
    >
      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="gap-5">
        <TabsList className="h-auto flex-wrap" aria-label={t('assess.page.tabsLabel')}>
          {TABS.map((tabItem) => (
            <TabsTrigger key={tabItem.value} value={tabItem.value}>
              {t(`assess.page.tabs.${tabItem.value}`)}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="banks">
          <Reveal>
            <Panel
              title={t('assess.page.banksTitle')}
              description={t('assess.page.banksDescription')}
            >
              <QuestionBank />
            </Panel>
          </Reveal>
        </TabsContent>
        <TabsContent value="builder">
          <AssessmentBuilder />
        </TabsContent>
        <TabsContent value="attempts">
          <AttemptsTab />
        </TabsContent>
        <TabsContent value="rubrics">
          <section className="grid gap-4">
            <h2 className="font-display text-2xl font-normal text-ink">
              {t('assess.page.rubricsTitle')}
            </h2>
            <Rubrics />
          </section>
        </TabsContent>
      </Tabs>
    </ManagePage>
  )
}
