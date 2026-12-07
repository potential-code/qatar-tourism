import {
  CircleCheckIcon,
  InfoIcon,
  Loader2Icon,
  OctagonXIcon,
  TriangleAlertIcon,
} from "lucide-react"
import { useTranslation } from "react-i18next"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { useDirection } from "@/i18n/useDirection"

/**
 * App toaster. Follows the language's direction; in Arabic the toast region and close button
 * are named from `common:shell` (English keeps sonner's own defaults).
 */
const Toaster = ({ ...props }: ToasterProps) => {
  const { t } = useTranslation()
  const dir = useDirection()
  const arabic = dir === "rtl"

  return (
    <Sonner
      theme="light"
      className="toaster group"
      dir={dir}
      containerAriaLabel={arabic ? t("shell.toastRegion") : undefined}
      toastOptions={
        arabic ? { closeButtonAriaLabel: t("shell.toastClose") } : undefined
      }
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
        error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
