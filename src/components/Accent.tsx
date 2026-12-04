/* Заголовок у стилі бренду: звичайна частина Cormorant + слово-акцент каліграфією (Pinyon Script / Great Vibes) */
export default function Accent({ lead, em, br = false }: { lead: string; em: string; br?: boolean }) {
  return (
    <>
      {lead}{br ? <br /> : ' '}<em className="script">{em}</em>
    </>
  )
}
