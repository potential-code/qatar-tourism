import type { AttendanceValue, SessionFormat, SessionStatus } from '@shared/constants'
import { useTranslation } from 'react-i18next'
import {
  ATTENDANCE_LABEL,
  FORMAT_LABEL,
  locationLabel,
  RSVP_LABEL,
  STATUS_LABEL,
} from '@/features/sessions/utils/session-labels'
import { tr } from '@/i18n/localised'

type LocatedSession = {
  format: SessionFormat
  venue: string | null
  room: string | null
  meetingRef: string | null
}

/**
 * Session labels for the trainer workspace in the active language. English is exactly the shared
 * `session-labels` text; Arabic comes from `trainer:labels.*`, and seed venues and rooms go
 * through `tr`.
 */
export function useSessionLabels() {
  const { t, i18n } = useTranslation('trainer')
  const ar = i18n.language === 'ar'
  return {
    format: (format: SessionFormat) => (ar ? t(`labels.format.${format}`) : FORMAT_LABEL[format]),
    status: (status: SessionStatus) => (ar ? t(`labels.status.${status}`) : STATUS_LABEL[status]),
    attendance: (value: AttendanceValue) =>
      ar ? t(`labels.attendance.${value}`) : ATTENDANCE_LABEL[value],
    rsvp: (status: string) => {
      if (!ar) return RSVP_LABEL[status] ?? status
      const key = `labels.rsvp.${status}`
      return i18n.exists(key, { ns: 'trainer' }) ? String(t(key as never)) : status
    },
    location: (session: LocatedSession) => {
      if (!ar) return locationLabel(session)
      if (session.format === 'in_person') {
        const parts = [session.venue, session.room].filter(Boolean) as string[]
        return parts.length > 0
          ? parts.map((part) => tr(part, 'ar')).join('، ')
          : t('labels.venueTbc')
      }
      return session.meetingRef
        ? t('labels.demoMeetingRoom', { ref: session.meetingRef })
        : t('labels.onlineRoomTbc')
    },
  }
}
