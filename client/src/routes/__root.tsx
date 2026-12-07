import { createRootRouteWithContext, Outlet } from '@tanstack/react-router'
import type { RouterContext } from '@/lib/router-context'

export const Route = createRootRouteWithContext<RouterContext>()({
  component: () => (
    // Demo controls (switch portal, reset) live in the portal and onboarding top bars.
    <Outlet />
  ),
})
