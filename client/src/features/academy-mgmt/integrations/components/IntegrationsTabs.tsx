import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { IllustrativeNote } from '@/components/layout/IllustrativeNote'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ApiTab } from './ApiTab'
import { ContentHostingTab } from './ContentHostingTab'
import { CrmTab } from './crm/CrmTab'
import { DataResidencyTab } from './DataResidencyTab'
import { OverviewTab } from './OverviewTab'
import { SsoTab } from './SsoTab'

const TABS = [
  { value: 'overview', label: 'integ.tabs.overview' },
  { value: 'sso', label: 'integ.tabs.sso' },
  { value: 'api', label: 'integ.tabs.api' },
  { value: 'hosting', label: 'integ.tabs.hosting' },
  { value: 'residency', label: 'integ.tabs.residency' },
  { value: 'crm', label: 'integ.tabs.crm' },
] as const

/** The six tabs of Integrations and Security under the standard illustrative-configuration note. */
export function IntegrationsTabs({ initialTab = 'overview' }: { initialTab?: string }) {
  const { t } = useTranslation('integrations')
  const [tab, setTab] = useState(initialTab)
  return (
    <div className="grid gap-6">
      <IllustrativeNote />
      <Tabs value={tab} onValueChange={setTab} className="gap-6">
        <div className="overflow-x-auto">
          <TabsList aria-label={t('integ.tabs.label')} className="h-auto flex-wrap justify-start">
            {TABS.map((item) => (
              <TabsTrigger key={item.value} value={item.value}>
                {t(item.label)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <TabsContent value="overview">
          <OverviewTab onOpenTab={setTab} />
        </TabsContent>
        <TabsContent value="sso">
          <SsoTab />
        </TabsContent>
        <TabsContent value="api">
          <ApiTab />
        </TabsContent>
        <TabsContent value="hosting">
          <ContentHostingTab />
        </TabsContent>
        <TabsContent value="residency">
          <DataResidencyTab />
        </TabsContent>
        <TabsContent value="crm">
          <CrmTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
