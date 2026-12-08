import { useEffect, useRef, useState } from 'react'
import { buildMessage, wa } from './App'

/* ---------- Battlecard demo ----------
   Dropbox Plus values: dropbox.com/plans, 8 Dec 2026 (US). "Your product" is an invented example.
   Only the rows where your product leads are shown; one more row slides in after a moment. */
type Val = { n: number; dec?: number; pre?: string; post?: string } | string
type Row = { k: string; us: Val; them: Val; talk: string }
const ROWS: Row[] = [
  { k: 'מחיר ל-2TB', us: { n: 8.99, dec: 2, pre: '$', post: ' לחודש' }, them: { n: 9.99, dec: 2, pre: '$', post: ' לחודש' }, talk: 'אותו נפח אחסון, וזול יותר בכל חודש.' },
  { k: 'שחזור קבצים שנמחקו', us: { n: 90, post: ' יום' }, them: { n: 30, post: ' יום' }, talk: 'קובץ שנמחק בטעות? אצלנו יש פי 3 זמן לשחזר אותו.' },
  { k: 'העברת קבצים גדולים', us: { n: 100, pre: 'עד ', post: 'GB' }, them: { n: 50, pre: 'עד ', post: 'GB' }, talk: 'אפשר לשלוח קבצים כפולים בגודלם.' },
  { k: 'בקשות חתימה', us: 'ללא הגבלה', them: { n: 3, post: ' בחודש' }, talk: 'מי ששולח חוזים לחתימה ייתקע אצלם אחרי 3 בקשות בחודש.' },
  { k: 'ניהול צוות', us: 'כלול', them: 'רק מ-$15 למשתמש', talk: 'אצלם ניהול צוות דורש תוכנית עסקית.' },
  { k: 'הצפנה מקצה לקצה', us: 'כלולה', them: 'רק מ-$24 למשתמש', talk: 'אצלם הצפנה מקצה לקצה רק בתוכנית היקרה.' },
]
const LATE: Row = { k: 'קישורים מוגנים בסיסמה', us: 'כלול', them: 'לא בתוכנית', talk: 'שיתוף קבצים רגישים עם סיסמה, בלי לשדרג.' }

function Num({ v, t }: { v: Val; t: number }) {
  if (typeof v === 'string') return <>{v}</>
  const e = 1 - Math.pow(1 - Math.min(1, t), 3)
  return <span className="tabular-nums">{v.pre}{(v.n * e).toFixed(v.dec ?? 0)}{v.post}</span>
}

export function Battle() {
  const [t, setT] = useState(0)
  const [late, setLate] = useState(false)
  const [open, setOpen] = useState<string | null>(null)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setT(1); setLate(true); return }
    let raf = 0
    const t0 = performance.now()
    const tick = (now: number) => { const v = (now - t0) / 1400; setT(Math.min(1, v)); if (v < 1) raf = requestAnimationFrame(tick) }
    raf = requestAnimationFrame(tick)
    const id = window.setTimeout(() => setLate(true), 2600)
    return () => { cancelAnimationFrame(raf); clearTimeout(id) }
  }, [])
  const rows = late ? [...ROWS, LATE] : ROWS
  return (
    <div>
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#25d366]"><i className="v2-live" />מתעדכן אוטומטית</div>
          <div className="mt-1 text-lg font-bold leading-tight text-white">המוצר שלכם <span className="font-normal text-white/60">מול</span> Dropbox Plus</div>
        </div>
        <div className="text-left">
          <div key={rows.length} className="v2-pop pv-big text-3xl text-[#25d366]">{rows.length}</div>
          <div className="text-xs text-white/60">יתרונות</div>
        </div>
      </div>
      <div className="mt-4 overflow-hidden rounded-2xl border border-black/5 bg-white text-[#111b21]">
        <div className="grid grid-cols-[1.3fr_1fr_1fr] gap-2 border-b border-black/5 px-3 py-2 text-xs font-semibold v2-muted">
          <span>פרמטר</span><span>המוצר שלכם</span><span>Dropbox Plus</span>
        </div>
        <ul>
          {rows.map((r) => {
            const on = open === r.k
            const fresh = r === LATE
            return (
              <li key={r.k} className={`border-b border-black/5 last:border-0 ${fresh ? 'v2-newrow' : ''}`}>
                <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : r.k)} className="grid w-full grid-cols-[1.3fr_1fr_1fr] items-center gap-2 px-3 py-2.5 text-right text-sm hover:bg-black/[.02]">
                  <span className="font-medium">{r.k}{fresh && <span className="mr-1.5 rounded-full bg-[#25d366] px-1.5 py-0.5 text-[0.65rem] font-semibold text-white">חדש</span>}</span>
                  <span className="font-semibold text-[#008069]">▲ <Num v={r.us} t={t} /></span>
                  <span className="v2-muted"><Num v={r.them} t={t} /></span>
                </button>
                {on && <div className="v2-pop mx-3 mb-2.5 rounded-xl bg-[#111b21] px-3 py-2 text-xs text-white/90"><b className="text-[#25d366]">מה להגיד ללקוח:</b> {r.talk}</div>}
              </li>
            )
          })}
        </ul>
      </div>
      {late && <div className="v2-pop mt-3 rounded-2xl bg-[#d9fdd3] px-3 py-2.5 text-sm text-[#111b21]">🔔 שורה חדשה נוספה לכרטיס, וצוות המכירות קיבל עדכון.</div>}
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
  const [log, setLog] = useState<{ from: 'b' | 'c'; t: string; at: string }[]>([{ from: 'b', t: STEPS[0].q, at: '' }])
  useEffect(() => setLog((l) => l.map((m, i) => (i === 0 && !m.at ? { ...m, at: now() } : m))), [])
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
        <div ref={box} className="v2-chat v2-scroll h-[17rem] space-y-1.5 overflow-y-auto px-3 py-3" aria-live="polite">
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
