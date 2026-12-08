import { useEffect, useRef, useState } from 'react'
import { buildMessage, wa } from './App'

/* ---------- Battlecard demo ----------
   Dropbox Plus column: taken from dropbox.com/plans on 8 Dec 2026 (US prices).
   "Your product" column: an invented example product. */
type Row = { k: string; us: string; them: string; w: 'us' | 'them' | 'tie'; talk: string }
const ROWS: Row[] = [
  { k: 'מחיר ל-2TB', us: '$8.99 לחודש', them: '$9.99 לחודש', w: 'us', talk: 'אותו נפח אחסון, וזול יותר בכל חודש.' },
  { k: 'עלות ל-GB', us: '≈0.45¢', them: '≈0.5¢', w: 'us', talk: 'בחישוב ל-GB אנחנו זולים בכ-10%.' },
  { k: 'מכשירים מחוברים', us: 'עד 5', them: 'ללא הגבלה', w: 'them', talk: 'אם הלקוח עובד על יותר מ-5 מכשירים, כדאי להציע את התוכנית העסקית.' },
  { k: 'שחזור קבצים שנמחקו', us: '90 יום', them: '30 יום', w: 'us', talk: 'קובץ שנמחק בטעות? אצלנו יש פי 3 זמן לשחזר אותו.' },
  { k: 'עריכת PDF', us: '✓', them: '✓', w: 'tie', talk: 'שניהם מאפשרים לערוך PDF. לא להתעכב על זה.' },
  { k: 'בקשות חתימה', us: 'ללא הגבלה', them: '3 בחודש', w: 'us', talk: 'מי ששולח חוזים לחתימה ייתקע אצלם אחרי 3 בקשות בחודש.' },
  { k: 'ניהול סיסמאות', us: 'כלול', them: 'לא בתוכנית', w: 'us', talk: 'מנהל סיסמאות כלול, בלי עוד מנוי.' },
  { k: 'ניהול צוות', us: 'כלול', them: 'רק מ-Standard', w: 'us', talk: 'אצלם ניהול צוות מתחיל ב-$15 למשתמש.' },
  { k: 'הצפנה מקצה לקצה', us: 'כלולה', them: 'רק ב-Advanced', w: 'us', talk: 'אצלם הצפנה מקצה לקצה רק בתוכנית של $24 למשתמש.' },
]

export function Battle() {
  const [filter, setFilter] = useState<'all' | 'us' | 'them'>('all')
  const [open, setOpen] = useState<string | null>(ROWS[3].k)
  const [scan, setScan] = useState(-1)
  const timer = useRef<number>(0)
  useEffect(() => () => clearInterval(timer.current), [])
  const rescan = () => {
    clearInterval(timer.current)
    let i = 0
    setScan(0)
    timer.current = window.setInterval(() => { i++; if (i >= ROWS.length) { clearInterval(timer.current); setScan(ROWS.length) } else setScan(i) }, 220)
  }
  const wins = ROWS.filter((r) => r.w === 'us').length
  const rows = ROWS.filter((r) => filter === 'all' || r.w === filter)
  const scanning = scan >= 0 && scan < ROWS.length
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wide text-[#008069]">Battlecard</div>
          <div className="text-lg font-bold leading-tight">המוצר שלכם <span className="v2-muted font-normal">מול</span> Dropbox Plus</div>
        </div>
        <div className="text-left">
          <div className="pv-big text-3xl text-[#008069]">{wins}/{ROWS.length}</div>
          <div className="text-xs v2-muted">פרמטרים שאתם מובילים בהם</div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="v2-seg !inline-flex w-auto text-sm" role="group" aria-label="סינון">
          {([['all', 'הכול'], ['us', 'אתם מובילים'], ['them', 'הם מובילים']] as const).map(([v, t]) => (
            <button key={v} type="button" aria-pressed={filter === v} onClick={() => setFilter(v)} className="!px-3">{t}</button>
          ))}
        </div>
        <button type="button" onClick={rescan} disabled={scanning} className="v2-chip mr-auto !py-1.5 text-sm">{scanning ? 'בודק…' : '↻ לבדוק שוב עכשיו'}</button>
      </div>
      <div className="mt-3 overflow-hidden rounded-2xl border border-white/70 bg-white/55">
        <div className="grid grid-cols-[1.25fr_1fr_1fr] gap-2 border-b border-black/5 px-3 py-2 text-xs font-semibold v2-muted">
          <span>פרמטר</span><span>המוצר שלכם</span><span>Dropbox Plus</span>
        </div>
        <ul>
          {rows.map((r) => {
            const i = ROWS.indexOf(r)
            const on = open === r.k
            return (
              <li key={r.k} className={`border-b border-black/5 last:border-0 transition-colors ${scanning && scan === i ? 'bg-[#d9fdd3]/70' : ''}`}>
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : r.k)} className="grid w-full grid-cols-[1.25fr_1fr_1fr] items-center gap-2 px-3 py-2.5 text-right text-sm hover:bg-white/60">
                  <span className="font-medium">{r.k}</span>
                  <span className={r.w === 'us' ? 'font-semibold text-[#008069]' : ''}>{r.w === 'us' && '▲ '}{r.us}</span>
                  <span className={r.w === 'them' ? 'font-semibold text-[#c2410c]' : 'v2-muted'}>{r.w === 'them' && '▲ '}{r.them}</span>
                </button>
                {on && <div className="v2-pop mx-3 mb-2.5 rounded-xl bg-[#111b21] px-3 py-2 text-xs text-white/90"><b className="text-[#25d366]">מה להגיד ללקוח:</b> {r.talk}</div>}
              </li>
            )
          })}
        </ul>
      </div>
      <div className="mt-3 flex items-start gap-2 rounded-2xl bg-white/60 px-3 py-2.5 text-xs">
        <span aria-hidden="true">🔔</span>
        <span>{scan === ROWS.length ? 'נבדק עכשיו ✓ כל השורות מעודכנות.' : 'הסוכן בודק את אתרי המתחרים כל יום. כשמחיר או פיצ׳ר משתנה, מגיעה התראה לצוות המכירות ב-Slack או בוואטסאפ, והכרטיס מתעדכן לבד.'}</span>
      </div>
      <p className="mt-3 text-xs v2-muted">דמו להמחשה. העמודה של Dropbox לקוחה מ-dropbox.com/plans ב-8.12.2026 (מחירים בדולרים). "המוצר שלכם" הוא מוצר בדוי.</p>
    </div>
  )
}

/* ---------- Contact form as a WhatsApp chat ---------- */
type Step = { key: 'name' | 'business' | 'help'; q: string; ph: string; chips?: string[] }
const STEPS: Step[] = [
  { key: 'name', q: 'היי! 👋 נשמח להכיר. איך קוראים לך?', ph: 'השם שלך' },
  { key: 'business', q: 'נעים מאוד, {name}! ומה שם העסק?', ph: 'שם העסק' },
  { key: 'help', q: 'במה נוכל לעזור?', ph: 'כתבו במילים שלכם', chips: ['סוכן וואטסאפ ללקוחות', 'Battlecards מול מתחרים', 'אוטומציה לקבלות והוצאות', 'עוד לא בטוח/ה'] },
]
const now = () => { const d = new Date(); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` }

export function ChatForm() {
  const [form, setForm] = useState({ name: '', business: '', help: '' })
  const [step, setStep] = useState(0)
  const [log, setLog] = useState<{ from: 'b' | 'c'; t: string; at: string }[]>([{ from: 'b', t: STEPS[0].q, at: now() }])
  const [val, setVal] = useState('')
  const [typing, setTyping] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const done = step >= STEPS.length
  useEffect(() => { const b = box.current; if (b) b.scrollTo({ top: b.scrollHeight, behavior: 'smooth' }) }, [log, typing])

  const send = (raw: string) => {
    const t = raw.trim()
    if (!t || done || typing) return
    const s = STEPS[step]
    const next = { ...form, [s.key]: t }
    setForm(next); setVal('')
    setLog((l) => [...l, { from: 'c', t, at: now() }])
    setTyping(true)
    window.setTimeout(() => {
      setTyping(false)
      const n = step + 1
      setStep(n)
      const q = n < STEPS.length ? STEPS[n].q.replace('{name}', next.name) : 'מעולה, הכול מוכן ✓ לחצו על הכפתור, ההודעה תיפתח אצלכם בוואטסאפ ונחזור אליכם בהקדם.'
      setLog((l) => [...l, { from: 'b', t: q, at: now() }])
      if (n < STEPS.length) input.current?.focus()
    }, 750)
  }
  const reset = () => { setForm({ name: '', business: '', help: '' }); setStep(0); setVal(''); setLog([{ from: 'b', t: STEPS[0].q, at: now() }]) }
  const cur = STEPS[Math.min(step, STEPS.length - 1)]

  return (
    <div className="v2-phone mx-auto w-full max-w-[24rem]">
      <div className="v2-screen">
        <div className="v2-island" aria-hidden="true" />
        <div className="v2-wahead">
          <img src="/icon.svg" alt="" width="36" height="36" className="h-9 w-9 rounded-full bg-white p-1" />
          <div className="min-w-0 flex-1 leading-tight"><div className="text-[0.95rem] font-semibold">SochenAI</div><div className="text-xs text-[#667781]">{typing ? 'מקליד…' : 'עונים בדרך כלל תוך שעה'}</div></div>
        </div>
        <div ref={box} className="v2-chat v2-scroll h-[22rem] space-y-1.5 overflow-y-auto px-3 py-3" aria-live="polite">
          {log.map((m, i) => (
            <div key={i} className={`flex ${m.from === 'b' ? 'justify-start' : 'justify-end'}`}>
              <div className={`v2-pop v2-bub ${m.from === 'b' ? 'in' : 'out'}`}><span>{m.t}</span><span className="v2-meta">{m.at}{m.from === 'c' && <b className="text-[#53bdeb]"> ✓✓</b>}</span></div>
            </div>
          ))}
          {typing && <div className="flex justify-start"><div className="v2-bub in flex gap-1 !px-4 !py-3"><i className="v2-dot" /><i className="v2-dot" style={{ animationDelay: '.15s' }} /><i className="v2-dot" style={{ animationDelay: '.3s' }} /></div></div>}
          {!typing && !done && cur.chips && step === 2 && (
            <div className="flex flex-wrap justify-end gap-1.5 pt-1">{cur.chips.map((c) => <button key={c} type="button" onClick={() => send(c)} className="v2-reply v2-pop">{c}</button>)}</div>
          )}
          {done && !typing && (
            <div className="flex flex-col items-center gap-2 pt-2">
              <a href={wa(buildMessage(form))} target="_blank" rel="noopener noreferrer" className="v2-solid v2-pop inline-flex items-center gap-2 rounded-full px-6 py-3 font-medium">שליחה בוואטסאפ ←</a>
              <button type="button" onClick={reset} className="text-xs text-[#667781] underline">להתחיל מחדש</button>
            </div>
          )}
        </div>
        <form className="v2-input" onSubmit={(e) => { e.preventDefault(); send(val) }}>
          <input ref={input} value={val} onChange={(e) => setVal(e.target.value)} disabled={done} aria-label={cur.ph} placeholder={done ? 'ההודעה מוכנה' : cur.ph} autoComplete={cur.key === 'name' ? 'name' : cur.key === 'business' ? 'organization' : 'off'} className="min-w-0 flex-1 rounded-full border border-black/10 bg-white px-4 py-2 text-[0.95rem] outline-none focus:border-[#00a884]" />
          <button type="submit" disabled={done || !val.trim()} aria-label="שליחה" className="flex h-10 w-10 flex-none items-center justify-center rounded-full bg-[#00a884] text-white transition disabled:opacity-40">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ transform: 'scaleX(-1)' }}><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z" /></svg>
          </button>
        </form>
      </div>
    </div>
  )
}

/* ---------- "What we built": endless auto-scrolling row like the main page, with tooltips ---------- */
export type GCard = { title: string; desc: string; visual: React.ReactNode }
const LOOPS = 5

export function Marquee({ cards }: { cards: GCard[] }) {
  const row = useRef<HTMLDivElement>(null)
  const hold = useRef(0)
  const hovering = useRef(false)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
  const swallow = useRef(false)
  const tipAt = useRef({ y: 0, w: 0 })
  const [dragging, setDragging] = useState(false)
  const [tip, setTip] = useState<{ i: number; x: number; y: number } | null>(null)
  const tipOpen = useRef(false)
  tipOpen.current = tip !== null
  const pause = (ms = 5000) => { hold.current = performance.now() + ms }

  useEffect(() => {
    const el = row.current
    if (!el) return
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const period = () => el.scrollWidth / LOOPS
    el.scrollLeft = period()
    let pos = el.scrollLeft, lastSet = pos, last = performance.now(), raf = 0
    const tick = (now: number) => {
      const dt = Math.min(now - last, 64)
      last = now
      const p = period(), cur = el.scrollLeft
      if (Math.abs(cur - lastSet) > 1.5) pos = cur
      let moved = false
      if (!calm && !hovering.current && !drag.current && !tipOpen.current && now > hold.current) { pos += dt * 0.045; moved = true }
      if (pos >= p * 3) { pos -= p * 2; moved = true } else if (pos < p) { pos += p * 2; moved = true }
      if (moved) { el.scrollLeft = pos; lastSet = el.scrollLeft } else { pos = cur; lastSet = cur }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    const onScroll = () => { if (Math.abs(window.scrollY - tipAt.current.y) > 24) setTip(null) }
    const onResize = () => { if (window.innerWidth !== tipAt.current.w) setTip(null) }
    const outside = (e: PointerEvent) => { if (!(e.target as Element).closest?.('.gcard')) setTip(null) }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    document.addEventListener('pointerdown', outside)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize); document.removeEventListener('pointerdown', outside) }
  }, [])

  const show = (i: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect()
    tipAt.current = { y: window.scrollY, w: window.innerWidth }
    setTip({ i, x: r.left + r.width / 2, y: r.bottom + r.height * 0.04 + 10 })
  }
  const step = (dir: 1 | -1) => {
    const el = row.current, card = el?.querySelector<HTMLElement>('.gcard')
    if (!el || !card) return
    pause(7000); setTip(null)
    el.scrollBy({ left: dir * (card.offsetWidth + 32), behavior: 'smooth' })
  }
  const items = Array.from({ length: LOOPS }, (_, k) => cards.map((c, j) => ({ c, k, j }))).flat()

  return (
    <div className="relative">
      <div
        ref={row}
        dir="ltr"
        className={`gallery-row flex gap-8 overflow-x-auto px-8 py-8 ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') hovering.current = true }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') { hovering.current = false; setTip(null) } }}
        onTouchStart={() => pause(7000)}
        onPointerDown={(e) => { if (e.pointerType === 'mouse' && e.button === 0) drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft, moved: false } }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const dx = e.clientX - d.x
          if (!d.moved && Math.abs(dx) > 4) { d.moved = true; e.currentTarget.setPointerCapture(e.pointerId); setDragging(true); setTip(null) }
          if (d.moved) e.currentTarget.scrollLeft = d.left - dx
        }}
        onPointerUp={() => {
          if (drag.current?.moved) { swallow.current = true; setTimeout(() => { swallow.current = false }, 0) }
          drag.current = null; setDragging(false); pause(4000)
        }}
        onPointerCancel={() => { drag.current = null; setDragging(false) }}
      >
        {items.map(({ c, k, j }) => {
          const first = k === 0
          return (
            <div key={`${k}-${j}`} className="gcard relative w-72 shrink-0 md:w-80" aria-hidden={first ? undefined : true}>
              <button
                type="button"
                dir="rtl"
                tabIndex={first ? 0 : -1}
                className="block w-full select-none text-right"
                onPointerEnter={(e) => { if (e.pointerType === 'mouse' && !drag.current) show(j, e.currentTarget) }}
                onPointerLeave={(e) => { if (e.pointerType === 'mouse') setTip(null) }}
                onFocus={(e) => { if (first && e.currentTarget.matches(':focus-visible')) { pause(8000); show(j, e.currentTarget) } }}
                onBlur={() => setTip(null)}
                onClick={(e) => { if (swallow.current) return; if (!window.matchMedia('(hover: hover)').matches) { if (tip?.i === j) setTip(null); else show(j, e.currentTarget) } }}
              >
                <div className="v2-gthumb aspect-video overflow-hidden rounded-3xl" dir="ltr">{c.visual}</div>
                <div className="mt-3 px-1 font-semibold">{c.title}</div>
                {first && <span className="sr-only">{c.desc}</span>}
              </button>
            </div>
          )
        })}
      </div>
      <button type="button" aria-label="הקודם" onClick={() => step(-1)} className="gal-arrow left-3 hidden md:grid">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
      </button>
      <button type="button" aria-label="הבא" onClick={() => step(1)} className="gal-arrow right-3 hidden md:grid">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
      </button>
      {tip && (
        <div role="tooltip" dir="rtl" className="gtip" style={{ left: Math.min(Math.max(tip.x, 172), window.innerWidth - 172), top: tip.y }}>
          <strong>{cards[tip.i].title}</strong>
          {cards[tip.i].desc}
        </div>
      )}
    </div>
  )
}
