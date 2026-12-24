import { useEffect, useRef } from 'react'
import { useI18n } from '../i18n/context'

/* opener: the button that was pressed; it gets focus back when the dialog closes */
export type ZoomedPhoto = { src: string; alt: string; title: string; opener: HTMLElement }

/* Full-size photo in a native dialog (Esc closes it), shared by "Before and after" and the certificates */
export default function PhotoZoom({ photo, onClose }: { photo: ZoomedPhoto | null; onClose: () => void }) {
  const { t } = useI18n()
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (photo) dialog.current?.showModal()
  }, [photo])

  return (
    <dialog ref={dialog} className="photo-zoom" aria-label={photo?.title} onClose={() => { photo?.opener.focus(); onClose() }}>
      <button type="button" className="pill pill-outline" onClick={() => dialog.current?.close()}>{t.cases.close}</button>
      {photo && <img src={photo.src} alt={photo.alt} />}
    </dialog>
  )
}
