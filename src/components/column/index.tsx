import type { FixedColumnID } from "@shared/types"
import { useTitle } from "react-use"
import { useTranslation } from "react-i18next"
import { Dnd } from "./dnd"
import { currentColumnIDAtom } from "~/atoms"

export function Column({ id }: { id: FixedColumnID }) {
  const [currentColumnID, setCurrentColumnID] = useAtom(currentColumnIDAtom)
  const { t } = useTranslation()
  useEffect(() => {
    setCurrentColumnID(id)
  }, [id, setCurrentColumnID])

  useTitle(t("title.page", { name: t(`column.${id}`) }))

  return (
    <>
      {id === currentColumnID && <Dnd />}
    </>
  )
}
