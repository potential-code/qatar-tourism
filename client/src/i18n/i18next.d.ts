import 'i18next'
import type { resources } from './index'

// Typed keys: `t('notes.title')` is checked against the English files at compile time. `common` is
// the default namespace; the others are listed in NAMESPACES (index.ts), e.g. `useTranslation('mgmt')`.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common'
    resources: (typeof resources)['en']
  }
}
