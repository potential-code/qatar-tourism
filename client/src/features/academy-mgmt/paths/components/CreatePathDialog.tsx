import type { ProgrammeCode } from '@shared/constants'
import { useNavigate } from '@tanstack/react-router'
import { type FormEvent, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { tr } from '@/i18n/localised'
import { useCreatePath } from '../queries/paths.queries'
import type { PathSummary } from '../types'

const BLANK = '__blank__'

/** A new path variant for a programme, copied from an existing path or started empty. */
export function CreatePathDialog({
  open,
  onOpenChange,
  programme,
  paths,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  programme: ProgrammeCode
  paths: PathSummary[]
}) {
  const { t, i18n } = useTranslation('integrations')
  const navigate = useNavigate()
  const create = useCreatePath()
  const source = paths.find((p) => p.isDefault) ?? paths[0]
  const [copyFrom, setCopyFrom] = useState(source?.id ?? BLANK)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  // biome-ignore lint/correctness/useExhaustiveDependencies: reset the form only when the dialog opens
  useEffect(() => {
    if (open) {
      setCopyFrom(source?.id ?? BLANK)
      setName('')
      setDescription('')
    }
  }, [open, programme])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    create.mutate(
      {
        programme,
        name,
        description,
        ...(copyFrom !== BLANK ? { copyFromPathId: copyFrom } : {}),
      },
      {
        onSuccess: (created) => {
          toast.success(t('paths.create.created', { code: created.code }))
          onOpenChange(false)
          navigate({ to: '/admin/manage/paths/$pathId', params: { pathId: created.id } })
        },
        onError: (error) => toast.error(tr(error.message, i18n.language)),
      },
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={submit} className="grid gap-5">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl font-normal">
              {t('paths.create.title', { programme })}
            </DialogTitle>
            <DialogDescription>{t('paths.create.description')}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-1.5">
            <Label htmlFor="path-name">{t('paths.create.name')}</Label>
            <Input
              id="path-name"
              required
              minLength={3}
              value={name}
              placeholder={t('paths.create.namePlaceholder')}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="path-description">{t('paths.create.descriptionLabel')}</Label>
            <Textarea
              id="path-description"
              required
              minLength={5}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="path-copy">{t('paths.create.startFrom')}</Label>
            <Select value={copyFrom} onValueChange={setCopyFrom}>
              <SelectTrigger id="path-copy" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {paths.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {t('paths.create.copyOf', { name: tr(p.name, i18n.language) })}
                  </SelectItem>
                ))}
                <SelectItem value={BLANK}>{t('paths.create.empty')}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              {t('paths.common.cancel')}
            </Button>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? t('paths.create.creating') : t('paths.create.submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
