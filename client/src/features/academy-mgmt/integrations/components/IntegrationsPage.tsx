import { useTranslation } from 'react-i18next'
import { ManagePage } from '../../hub/components/ManagePage'
import { IntegrationsTabs } from './IntegrationsTabs'

/** Admin, Academy Management, Integrations and Security (SPEC §2 and §8). */
export function IntegrationsPage() {
  const { t } = useTranslation('integrations')
  return (
    <ManagePage title={t('integ.page.title')} description={t('integ.page.description')}>
      <IntegrationsTabs />
    </ManagePage>
  )
}
