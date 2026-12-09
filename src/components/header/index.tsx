import { Link } from "@tanstack/react-router"
import { useIsFetching } from "@tanstack/react-query"
import { useTranslation } from "react-i18next"
import type { SourceID } from "@shared/types"
import { NavBar } from "../navbar"
import { Menu } from "./menu"
import { LangToggle } from "./lang-toggle"
import { currentSourcesAtom, goToTopAtom } from "~/atoms"
import { useLang } from "~/hooks/useLang"

function GoTop() {
  const { ok, fn: goToTop } = useAtomValue(goToTopAtom)
  return (
    <button
      type="button"
      title="Go To Top"
      className={$("i-ph:arrow-fat-up-duotone", ok ? "op-50 btn" : "op-0")}
      onClick={goToTop}
    />
  )
}

function Afdian() {
  return (
    <a
      href="https://afdian.com/a/tutoupower"
      target="_blank"
      rel="noopener noreferrer"
      title="去爱发电支持作者"
    >
      <img
        src={`${import.meta.env.BASE_URL}ai_fa_dian.jpg`}
        alt="爱发电"
        className="h-6 w-6 rounded-full object-cover cursor-pointer btn"
      />
    </a>
  )
}

function Github() {
  return (
    <button type="button" title="Github" className="i-ph:github-logo-duotone btn" onClick={() => window.open(Homepage)} />
  )
}

function Refresh() {
  const currentSources = useAtomValue(currentSourcesAtom)
  const { refresh } = useRefetch()
  const refreshAll = useCallback(() => refresh(...currentSources), [refresh, currentSources])

  const isFetching = useIsFetching({
    predicate: (query) => {
      const [type, id] = query.queryKey as ["source" | "entire", SourceID]
      return (type === "source" && currentSources.includes(id)) || type === "entire"
    },
  })

  return (
    <button
      type="button"
      title="Refresh"
      className={$("i-ph:arrow-counter-clockwise-duotone btn", isFetching && "animate-spin i-ph:circle-dashed-duotone")}
      onClick={refreshAll}
    />
  )
}

export function Header() {
  const { lang } = useLang()
  const { t } = useTranslation()

  return (
    <>
      <style>{`
        @keyframes newx-sheen {
          0% { background-position: 0% 50%; }
          100% { background-position: 260% 50%; }
        }
        .newx-wordmark {
          display: inline-block;
          background-image: linear-gradient(100deg, #22d3ee 0%, #6366f1 20%, #a855f7 40%, #f43f5e 60%, #f59e0b 80%, #22d3ee 100%);
          background-size: 260% 100%;
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          filter: drop-shadow(0 0 4px rgba(34, 211, 238, 0.45)) drop-shadow(0 0 10px rgba(168, 85, 247, 0.35));
          animation: newx-sheen 7s linear infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .newx-wordmark { animation: none; }
        }
      `}</style>
      <span className="flex justify-self-start">
        <Link to="/" className="flex gap-2 items-center">
          <div className="h-10 w-10 bg-cover bg-center rounded" title="logo" style={{ backgroundImage: `url(${import.meta.env.BASE_URL}favicon.png)` }} />
          <span className="text-2xl font-brand line-height-none! whitespace-nowrap">
            <span className="newx-wordmark">New X</span>
            {lang === "zh" && (
              <span className="text-sm text-neutral-400 ml-2 tracking-widest">{t("title.site")}</span>
            )}
          </span>
        </Link>
      </span>
      <span className="justify-self-center">
        <span className="hidden md:(inline-block)">
          <NavBar />
        </span>
      </span>
      <span className="justify-self-end flex gap-2 items-center text-xl text-primary-600 dark:text-primary">
        <GoTop />
        <Refresh />
        <Github />
        <Afdian />
        <LangToggle />
        <Menu />
      </span>
    </>
  )
}
