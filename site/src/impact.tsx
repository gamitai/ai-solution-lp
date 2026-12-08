import { useEffect, useRef, useState } from 'react'

const CORAL = '#fa8c7b'

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

export function useProgress(ref: React.RefObject<HTMLElement | null>) {
  const [p, setP] = useState(0)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const calc = () => {
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      const v = total > 0 ? clamp(-r.top / total) : 0
      setP((o) => (Math.abs(o - v) > 0.004 ? v : o))
    }
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(calc) }
    calc()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [ref])
  return p
}

export const SHORT: Record<string, string> = {
  'ניהול סטודיו לאימון': 'הזמנת אימונים, כרטיסיה ותזכורות בוואטסאפ, הכול במקום אחד.',
  'Competitor Feed + Slack': 'מעקב אוטומטי אחרי מתחרים, עם עדכונים ישר ל-Slack.',
  'שיבוץ צוותי מילואים': 'שיבוץ לפי תנאים ומגבלות דרך אייג׳נט בוואטסאפ, עם דשבורד.',
  'Automated Battlecards': 'PDF מעודכן שמשווה את החברה למתחרות, לאנשי מכירות.',
  'בוט וואטסאפ לשירות לקוחות': 'בוט שמכיר את החברה ועונה ללקוחות במקום עובד ייעודי.',
  'מערכת ניהול לדי ג׳יי': 'חוזים דיגיטליים, תזכורות ללקוחות ובקשת ביקורות, ב-CRM קטן.',
}

export const DOM = ['פנייה נקלטת', 'נענית אוטומטית', 'תור נקבע', 'תזכורת נשלחת', 'קבלה מוצאת', 'הוצאה נרשמת', 'דוח מוכן']
export const SAVED = ['בלי מענה ידני', 'בלי המתנה', 'בלי טלפונים', 'בלי רדיפה', 'בלי הקלדה', 'בלי טבלאות', 'זמן לצמוח']

export function Dominoes() {
  const ref = useRef<HTMLElement>(null)
  const p = useProgress(ref)
  const n = DOM.length
  const prog = clamp((p - 0.05) / 0.72) * (n + 0.6)
  const current = clamp(Math.floor(prog), 0, n - 1)
  const done = p > 0.85
  return (
    <section ref={ref} id="dominoes" aria-label="האימפקט של אוטומציה" className="relative h-[260svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center px-6 pt-14 md:px-16">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="pv-big text-[clamp(2rem,6vw,4.5rem)]">כל אוטומציה <span style={{ color: CORAL }}>מפילה את הבאה</span></h2>
          <p className="mt-3 h-8 text-xl font-bold md:text-2xl" aria-live="off">
            {done ? 'והזמן שנחסך? משקיעים אותו בצמיחה.' : <>{current + 1}. {DOM[current]} <span style={{ color: CORAL }}>· {SAVED[current]}</span></>}
          </p>
          <div className="mt-6 flex items-end overflow-visible" dir="rtl" style={{ ['--H' as string]: 'min(52svh, 50vw)', height: 'var(--H)', gap: 'clamp(.35rem,1.4vw,1.2rem)' }} aria-hidden="true">
            {DOM.map((_, i) => {
              const h = 14 * Math.pow(1.38, i)
              const fall = clamp(prog - i)
              const ang = Math.pow(fall, 1.6) * 82
              return (
                <div key={i} className="flex flex-none flex-col items-center justify-start rounded-md border border-[#c9d6ff] bg-gradient-to-b from-white to-[#dfe8ff] shadow-lg"
                  style={{ height: `${h}%`, aspectRatio: '1 / 2.3', transformOrigin: '0% 100%', transform: `rotate(${-ang}deg)`, opacity: fall > 0.98 ? 0.55 : 1, zIndex: n - i }}>
                  <span className="pv-big mt-[12%] text-[clamp(.9rem,3.2vw,2.6rem)] text-[#0c1a4d]">{i + 1}</span>
                  <span className="my-[10%] h-px w-4/5 bg-[#0c1a4d]/25" />
                  <span className="h-2 w-2 rounded-full" style={{ background: CORAL }} />
                  {i >= 3 && <span className="mt-[10%] flex flex-1 items-start justify-center px-1 text-center text-[clamp(.55rem,1.55vw,1rem)] font-extrabold leading-tight text-[#0c1a4d]">{SAVED[i]}</span>}
                </div>
              )
            })}
          </div>
          <p className="mt-5 max-w-2xl text-lg opacity-90">כל צעד שמפסיקים לעשות ידנית מפנה זמן לצעד הבא. ההשפעה מצטברת, והיא גדלה עם כל תהליך שמוסיפים.</p>
        </div>
      </div>
    </section>
  )
}

export const CATS = [
  { t: 'מענה ללקוחות', h: 1.5, c: '#ff8a7a' },
  { t: 'תורים ותזכורות', h: 1, c: '#ffc46b' },
  { t: 'קבלות וחשבוניות', h: 0.75, c: '#9fb7ff' },
  { t: 'הוצאות ומסמכים', h: 0.75, c: '#7be0c3' },
]
export const DAYS = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳']

export function Week({ accent = CORAL }: { accent?: string }) {
  const ref = useRef<HTMLElement>(null)
  const p = useProgress(ref)
  const q = clamp((p - 0.05) / 0.75) * CATS.length
  const s = CATS.map((_, i) => clamp(q - i))
  const hours = DAYS.length * CATS.reduce((a, c, i) => a + c.h * (1 - 0.9 * s[i]), 0)
  return (
    <section ref={ref} id="week" aria-label="לפני ואחרי" className="relative h-[250svh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center px-6 pt-14 md:px-16">
        <div className="mx-auto w-full max-w-6xl">
          <h2 className="pv-big text-[clamp(2rem,6vw,4.5rem)]">שבוע בעסק: <span style={{ color: accent }}>לפני ואחרי</span></h2>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-1">
            <div className="pv-big text-[clamp(2.4rem,7vw,5rem)] tabular-nums" style={{ color: accent }}>{hours.toFixed(0)}</div>
            <div className="text-lg font-bold md:text-xl">שעות בשבוע על עבודה ידנית וחוזרת</div>
          </div>
          <div className="mt-5 grid gap-6 md:grid-cols-[1fr_16rem]">
            <div className="grid grid-cols-5 gap-2 md:gap-3" style={{ height: 'min(44svh, 78vw)' }} aria-hidden="true">
              {DAYS.map((d, di) => (
                <div key={d} className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-white/25 bg-white/10">
                  <div className="py-1 text-center text-xs font-bold md:text-sm" style={{ background: 'rgba(255,255,255,.14)' }}>{d}</div>
                  <div className="flex min-h-0 flex-1 flex-col gap-[3px] p-[3px]">
                    {CATS.map((c, i) => (
                      <div key={c.t} className="rounded-md" style={{ flex: `0 0 ${(c.h / 8) * 100 * (1 - 0.9 * s[i])}%`, background: c.c, opacity: 0.95 - s[i] * 0.25 + di * 0, transition: 'none' }} />
                    ))}
                    <div className="flex min-h-0 flex-1 items-center justify-center rounded-md text-center text-[0.65rem] font-bold leading-tight text-[#0c1a4d] md:text-xs" style={{ background: `linear-gradient(180deg, ${accent}, ${accent === CORAL ? "#ffd0c7" : "#e7fce3"})`, opacity: 0.25 + 0.75 * clamp(q / CATS.length) }}>
                      <span className="px-1">{q > 2.2 ? 'זמן לעסק' : ''}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <ul className="space-y-3 self-center text-base">
              {CATS.map((c, i) => (
                <li key={c.t} className="flex items-center gap-3">
                  <span className="h-4 w-4 flex-none rounded" style={{ background: c.c }} />
                  <span className="flex-1">{c.t}</span>
                  <span className="font-bold" style={{ color: s[i] >= 1 ? '#7be0c3' : 'rgba(255,255,255,.55)' }}>{s[i] >= 1 ? '✓ AI' : ' '}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-4 text-sm opacity-75">דוגמה להמחשה: עסק קטן עם כ-4 שעות ניהול ביום. המספרים בכל עסק שונים, ובשיחת ההיכרות נבדוק מה מתאים לכם.</p>
        </div>
      </div>
    </section>
  )
}

