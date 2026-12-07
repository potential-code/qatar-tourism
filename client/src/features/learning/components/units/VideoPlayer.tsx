import type { ProgrammeCode } from '@shared/constants'
import { Captions, CheckCircle2 } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { useVideoTracking } from '../../hooks/useVideoTracking'

/** Arabic caption track label: the language's own name, the same in both portal languages. */
const ARABIC_TRACK_LABEL = 'العربية'

/**
 * Captioned sample video with watched-progress tracking (brief §7). Carries English and Arabic
 * caption tracks; the portal language's track is the default and is switched on when the
 * language changes. The title burned into the video frame is English in both languages.
 */
export function VideoPlayer({
  programme,
  courseCode,
  media,
  title,
  watchedPercent,
  positionSeconds,
  completeAt,
  completed,
}: {
  programme: ProgrammeCode
  courseCode: 'C01' | 'C03'
  media: { src: string; captions: string; captionsAr: string; poster: string }
  title: string
  watchedPercent: number
  positionSeconds: number
  completeAt: number | null
  completed: boolean
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { t, i18n } = useTranslation('learner')
  const captionLang = (i18n.resolvedLanguage ?? i18n.language) === 'ar' ? 'ar' : 'en'
  const { watched, lastResult } = useVideoTracking(videoRef, {
    programme,
    courseCode,
    initialPercent: watchedPercent,
    initialPosition: positionSeconds,
  })

  // Show only the portal language's captions. `default` alone is not enough: it applies once,
  // and the browser's own track selection can switch on a second track as the media loads. So
  // the modes are set now (language switch) and again when the metadata has loaded.
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const apply = () => {
      for (const track of Array.from(video.textTracks)) {
        track.mode = track.language === captionLang ? 'showing' : 'disabled'
      }
    }
    apply()
    video.addEventListener('loadedmetadata', apply, { once: true })
    return () => video.removeEventListener('loadedmetadata', apply)
  }, [captionLang])

  useEffect(() => {
    if (lastResult?.completedNow) toast.success(t('learning.video.complete', { title }))
  }, [lastResult?.completedNow, title, t])

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-xl bg-ink shadow-lg">
        <video
          ref={videoRef}
          controls
          preload="metadata"
          poster={media.poster}
          className="aspect-video w-full"
          aria-label={t('learning.video.aria', { title })}
        >
          <source src={media.src} type="video/mp4" />
          <track
            kind="captions"
            src={media.captions}
            srcLang="en"
            label={t('learning.video.captionsLabel')}
            default={captionLang === 'en'}
          />
          <track
            kind="captions"
            src={media.captionsAr}
            srcLang="ar"
            label={ARABIC_TRACK_LABEL}
            default={captionLang === 'ar'}
          />
        </video>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Badge variant="outline" className="gap-1.5 border-teal/30 text-teal-deep">
          <Captions aria-hidden /> {t('learning.video.badge')}
        </Badge>
        <p className="text-xs text-muted-foreground">{t('learning.video.noVoice')}</p>
      </div>
      <div className="flex flex-col gap-2 rounded-xl border bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-muted-foreground">
            {t('learning.video.watched', { n: Math.min(100, watched) })}
            {completeAt
              ? t('learning.video.completeAt', { n: completeAt })
              : t('learning.video.answerQuestions')}
          </span>
          {completed ? (
            <span className="inline-flex items-center gap-1 font-medium text-teal">
              <CheckCircle2 aria-hidden className="size-4" /> {t('learning.unit.complete')}
            </span>
          ) : null}
        </div>
        <Progress value={Math.min(100, watched)} aria-label={t('learning.video.progressAria')} />
      </div>
    </div>
  )
}
