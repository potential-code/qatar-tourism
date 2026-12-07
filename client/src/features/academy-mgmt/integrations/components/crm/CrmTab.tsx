import { Waypoints } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { tr } from '@/i18n/localised'
import { CRM_COPY } from '@/services/crm/common'
import { ConnectionPane } from './ConnectionPane'
import { EventFlowPane } from './EventFlowPane'
import { MappingPane } from './MappingPane'
import { ScenarioPanel } from './ScenarioPanel'
import { SyncLogPane } from './SyncLogPane'

/** CRM Integration: the prominent two-way copy, Run scenario and the four sub-tabs. */
export function CrmTab() {
  const { t, i18n } = useTranslation('integrations')
  const [scenario, setScenario] = useState(false)
  return (
    <div className="grid gap-6">
      <aside
        aria-label={t('crm.tab.bannerLabel')}
        className="flex items-start gap-4 rounded-xl border border-teal/30 bg-gradient-to-br from-teal-mist to-white p-5 rtl:bg-gradient-to-bl"
      >
        <Waypoints aria-hidden className="mt-0.5 size-6 shrink-0 text-teal" />
        <p className="text-base leading-relaxed text-ink">{tr(CRM_COPY.banner, i18n.language)}</p>
        <Button
          className="ms-auto shrink-0"
          variant={scenario ? 'secondary' : 'default'}
          aria-expanded={scenario}
          onClick={() => setScenario((v) => !v)}
        >
          {scenario ? t('crm.tab.hideScenario') : t('crm.tab.runScenario')}
        </Button>
      </aside>
      {scenario ? <ScenarioPanel /> : null}
      <Tabs defaultValue="connection" className="gap-5">
        <TabsList
          aria-label={t('crm.tab.sectionsLabel')}
          className="h-auto flex-wrap justify-start"
        >
          <TabsTrigger value="connection">{t('crm.tab.connection')}</TabsTrigger>
          <TabsTrigger value="mapping">{t('crm.tab.mapping')}</TabsTrigger>
          <TabsTrigger value="flow">{t('crm.tab.flow')}</TabsTrigger>
          <TabsTrigger value="log">{t('crm.tab.log')}</TabsTrigger>
        </TabsList>
        <TabsContent value="connection">
          <ConnectionPane />
        </TabsContent>
        <TabsContent value="mapping">
          <MappingPane />
        </TabsContent>
        <TabsContent value="flow">
          <EventFlowPane />
        </TabsContent>
        <TabsContent value="log">
          <SyncLogPane />
        </TabsContent>
      </Tabs>
    </div>
  )
}
