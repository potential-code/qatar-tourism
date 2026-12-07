import type { AdminAuditQuery } from '@shared/schemas/admin-governance'
import { queryOptions } from '@tanstack/react-query'
import i18n from '@/i18n'
import { downloadCsv } from '@/lib/download'
import * as governance from '@/services/admin/governance.service'

export const governanceKeys = {
  all: ['admin', 'governance'] as const,
  overview: () => [...governanceKeys.all, 'overview'] as const,
  permissions: () => [...governanceKeys.all, 'permissions'] as const,
  integrations: () => [...governanceKeys.all, 'integrations'] as const,
  audit: (query: Partial<AdminAuditQuery>) => [...governanceKeys.all, 'audit', query] as const,
}

export const hubOverviewQuery = () =>
  queryOptions({ queryKey: governanceKeys.overview(), queryFn: () => governance.getHubOverview() })

export const permissionsQuery = () =>
  queryOptions({
    queryKey: governanceKeys.permissions(),
    queryFn: () => governance.getPermissions(),
    staleTime: 5 * 60_000,
  })

export const integrationsQuery = () =>
  queryOptions({
    queryKey: governanceKeys.integrations(),
    queryFn: () => governance.listIntegrations(),
  })

/**
 * Query params as strings (empty values dropped). Still used by the users feature's queries
 * until that feature moves to its service.
 */
export function toQueryParams(query: Record<string, string | number | undefined>) {
  return Object.fromEntries(
    Object.entries(query)
      .filter(([, v]) => v !== undefined && v !== '')
      .map(([k, v]) => [k, String(v)]),
  )
}

/** Drops unset filters, so cache keys and service input stay minimal. */
const defined = (query: Partial<AdminAuditQuery>): Partial<AdminAuditQuery> =>
  Object.fromEntries(Object.entries(query).filter(([, v]) => v !== undefined && v !== ''))

export const auditQuery = (query: Partial<AdminAuditQuery>) =>
  queryOptions({
    queryKey: governanceKeys.audit(defined(query)),
    queryFn: () => governance.listAudit(defined(query)),
    placeholderData: (previous) => previous,
  })

/** Builds the audit CSV for the active filters (audited by the service) and saves it. */
export async function exportAuditLog(query: Partial<AdminAuditQuery>) {
  const { page: _page, pageSize: _size, ...filters } = defined(query)
  const result = await governance.exportAuditCsv(filters)
  downloadCsv(localiseAuditHeaders(result.csv), result.filename)
  return result.filename
}

/** The audit CSV columns, in the order `exportAuditCsv` writes them (`mgmt:audit.csv.*`). */
const AUDIT_CSV_COLUMNS = [
  'timestamp',
  'actor',
  'role',
  'action',
  'objectType',
  'object',
  'outcome',
  'reason',
  'before',
  'after',
] as const

/**
 * The service writes English headers; in Arabic the header row is swapped for the active
 * language. The UTF-8 BOM and every data row are kept as they are.
 */
function localiseAuditHeaders(csv: string): string {
  if ((i18n.resolvedLanguage ?? i18n.language) !== 'ar') return csv
  const bom = csv.startsWith('\uFEFF') ? '\uFEFF' : ''
  const body = csv.slice(bom.length)
  const end = body.search(/\r?\n/)
  const rest = end === -1 ? '' : body.slice(end)
  const header = AUDIT_CSV_COLUMNS.map((key) => i18n.t(`mgmt:audit.csv.${key}`)).join(',')
  return `\uFEFF${header}${rest}`
}
