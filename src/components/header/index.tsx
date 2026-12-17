import { Link } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { NavBar } from "../navbar"
import { useLang } from "~/hooks/useLang"

export function Header() {
  const { lang } = useLang()
  const { t } = useTranslation()

  return (
    <>
      <style>{`
        @keyframes newx-glow {
          0%, 100% { filter: drop-shadow(0 0 3px rgba(34, 211, 238, 0.5)) drop-shadow(0 0 9px rgba(139, 92, 246, 0.4)); }
          50% { filter: drop-shadow(0 0 6px rgba(168, 85, 247, 0.75)) drop-shadow(0 0 16px rgba(244, 114, 182, 0.5)); }
        }
        /* 浅色模式：同一条渐变，但压深明度并在浅底上保持可读 */
        .newx-wordmark {
          display: inline-block;
          background-image: linear-gradient(96deg, #0e7490 0%, #4f46e5 34%, #7e22ce 66%, #db2777 88%, #be123c 100%);
          -webkit-background-clip: text;
          background-clip: text;
          -webkit-text-fill-color: transparent;
          color: transparent;
          white-space: nowrap;
        }
        /* 深色模式：原来的霓虹发光字 */
        .dark .newx-wordmark {
          background-image: linear-gradient(96deg, #22d3ee 0%, #818cf8 34%, #c084fc 66%, #f472b6 88%, #fb7185 100%);
          filter: drop-shadow(0 0 4px rgba(34, 211, 238, 0.5)) drop-shadow(0 0 10px rgba(168, 85, 247, 0.45));
          animation: newx-glow 4.5s ease-in-out infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .dark .newx-wordmark { animation: none; }
        }
      `}</style>
      <span className="flex justify-self-start">
        <Link to="/" className="flex items-center" aria-label="New X">
          <span className="text-xl sm:text-2xl font-brand line-height-none!">
            <span className="newx-wordmark">New X</span>
            {lang === "zh" && (
              <span className="hidden sm:inline text-sm text-neutral-500 dark:text-neutral-400 ml-2 tracking-widest">{t("title.site")}</span>
            )}
          </span>
        </Link>
      </span>
      <NavBar />
    </>
  )
}
