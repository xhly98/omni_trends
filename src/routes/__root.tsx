import "~/styles/globals.css"
import "virtual:uno.css"
import { Outlet, createRootRouteWithContext } from "@tanstack/react-router"
import { TanStackRouterDevtools } from "@tanstack/router-devtools"
import { ReactQueryDevtools } from "@tanstack/react-query-devtools"
import type { QueryClient } from "@tanstack/react-query"
import { isMobile } from "react-device-detect"
import { Header } from "~/components/header"
import { GlobalOverlayScrollbar } from "~/components/common/overlay-scrollbar"
import { Toast } from "~/components/common/toast"
import { SearchBar } from "~/components/common/search-bar"

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient
}>()({
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
})

function NotFoundComponent() {
  const nav = Route.useNavigate()
  useEffect(() => {
    nav({ to: "/" })
  }, [nav])
}

function RootComponent() {
  useOnReload()
  usePWA()
  return (
    <>
      <GlobalOverlayScrollbar
        className={$([
          !isMobile && "px-4",
          "h-full overflow-x-auto",
          "md:(px-10)",
          "lg:(px-24)",
        ])}
      >
        <header
          className={$([
            "flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-4 px-5",
            "md:(gap-x-4)",
            "lg:(py-6)",
            "sticky top-0 z-10 backdrop-blur-md",
            "bg-zinc-100/70 dark:bg-transparent",
          ])}
        >
          <Header />
        </header>
        <main className={$([
          "mt-2",
          "min-h-[calc(100dvh-96px)]",
          "md:(min-h-[calc(100dvh-108px)])",
        ])}
        >
          <Outlet />
        </main>
      </GlobalOverlayScrollbar>
      <Toast />
      <SearchBar />
      {import.meta.env.DEV && (
        <>
          <ReactQueryDevtools buttonPosition="bottom-left" />
          <TanStackRouterDevtools position="bottom-right" />
        </>
      )}
    </>
  )
}
