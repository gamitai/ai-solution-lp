import { StrictMode, useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import '@fontsource-variable/noto-sans-hebrew'
import './v2.css'
import { faqs, projects, services, steps, buildMessage, wa, OPENING, Thumb } from './App'
import { SHORT, Week, useProgress, clamp } from './impact'

const BLUE = '#008069'
const CORAL = '#00a884'

/* ---------- Interactive demo: every name and number here is invented ---------- */
type Node = { b: string; o?: [string, string][]; e?: string[] }
type Flow = { id: string; label: string; name: string; nodes: Record<string, Node> }

const FLOWS: Flow[] = [
  {
    id: 'salon', label: 'מספרה', name: 'מספרה לדוגמה',
    nodes: {
      root: { b: 'היי! 👋 כאן העוזר הדיגיטלי של המספרה. אפשר לשאול על מחירים, שעות ותורים.', o: [['כמה עולה תספורת?', 'price'], ['אפשר לקבוע תור למחר?', 'book'], ['אתם פתוחים בשישי?', 'hours']] },
      price: { b: 'תספורת נשים 180 ₪, תספורת גברים 90 ₪. לקבוע לך תור?', o: [['כן, למחר', 'book'], ['אתם פתוחים בשישי?', 'hours']] },
      hours: { b: 'בשישי פתוחים 8:00–14:00. לשמור לך מקום?', o: [['כן, לקבוע תור', 'book']] },
      book: { b: 'מחר יש פנוי ב-10:00, ב-13:30 או ב-17:00. מה מתאים?', o: [['17:00', 'booked'], ['13:30', 'booked']] },
      booked: { b: 'נקבע ✓ מחר ב-{x}. אשלח לך תזכורת בבוקר.', e: ['📅 התור נכנס ליומן', '🔔 תזכורת תוזמנה'], o: [['אפשר להוסיף גם צבע?', 'color']] },
      color: { b: 'בטח, הוספתי צבע לתור ✓ התור יימשך כשעתיים.', e: ['📝 התור עודכן ביומן'] },
    },
  },
  {
    id: 'clinic', label: 'קליניקה', name: 'קליניקה לדוגמה',
    nodes: {
      root: { b: 'שלום! כאן העוזרת הדיגיטלית של הקליניקה. במה אפשר לעזור?', o: [['אני צריך להזיז תור', 'cancel'], ['כמה זמן נמשך טיפול?', 'len'], ['אפשר לקבוע תור ראשון?', 'book']] },
      cancel: { b: 'מצאתי את התור שלך ביום ג׳ ב-16:00. להעביר אותו או לבטל?', o: [['להעביר ליום אחר', 'move'], ['לבטל', 'cancelled']] },
      move: { b: 'יש פנוי ביום ד׳ ב-9:30 או ביום ה׳ ב-18:00.', o: [['יום ה׳ 18:00', 'moved'], ['יום ד׳ 9:30', 'moved']] },
      moved: { b: 'הועבר ✓ {x}. השעה הקודמת התפנתה, והצעתי אותה למי שחיכה ברשימת ההמתנה.', e: ['📅 היומן עודכן', '📣 הודעה נשלחה לרשימת ההמתנה'] },
      cancelled: { b: 'בוטל ✓ להזכיר לך לקבוע מחדש בעוד שבוע?', e: ['📅 התור בוטל ביומן'], o: [['כן, תזכירו לי', 'remind']] },
      remind: { b: 'מעולה, אזכיר לך ✓', e: ['🔔 תזכורת תוזמנה לעוד שבוע'] },
      len: { b: 'טיפול נמשך 45 דקות. בטיפול הראשון כדאי להגיע 10 דקות לפני.', o: [['לקבוע תור ראשון', 'book']] },
      book: { b: 'יש פנוי ביום ד׳ ב-9:30 או ביום ה׳ ב-18:00.', o: [['יום ד׳ 9:30', 'booked'], ['יום ה׳ 18:00', 'booked']] },
      booked: { b: 'נקבע ✓ {x}. שלחתי לך טופס הרשמה קצר למילוי לפני הטיפול.', e: ['📅 התור נכנס ליומן', '📄 טופס הרשמה נשלח'] },
    },
  },
  {
    id: 'studio', label: 'סטודיו כושר', name: 'סטודיו לדוגמה',
    nodes: {
      root: { b: 'היי! 💪 כאן הבוט של הסטודיו. מה תרצי לעשות?', o: [['אילו אימונים יש מחר?', 'classes'], ['כמה אימונים נשארו לי?', 'card'], ['מה השיא שלי בסקוואט?', 'pr']] },
      classes: { b: 'מחר: פילאטיס ב-8:00 (3 מקומות) וכוח ב-19:00 (מקום אחרון!).', o: [['להירשם לכוח 19:00', 'reg']] },
      reg: { b: 'נרשמת ✓ אימון כוח מחר ב-19:00. תזכורת תגיע שעתיים לפני.', e: ['✅ נרשמת לאימון', '🎟️ ירד אימון מהכרטיסייה'] },
      card: { b: 'נשארו לך 3 אימונים מתוך 10. לחדש את הכרטיסייה?', o: [['כן, לחדש', 'renew']] },
      renew: { b: 'שלחתי לך קישור לתשלום. אחרי התשלום הכרטיסייה תתחדש אוטומטית ✓', e: ['💳 קישור לתשלום נשלח'] },
      pr: { b: 'השיא שלך בסקוואט: 30 ק״ג, מלפני שבועיים 🎉', o: [['אילו אימונים יש מחר?', 'classes']] },
    },
  },
  {
    id: 'leads', label: 'סינון לידים', name: 'משרד עורכי דין לדוגמה',
    nodes: {
      root: { b: 'שלום! פנייתך התקבלה. כדי לבדוק זכאות לפיצוי: מתי התרחש האירוע?', o: [['בשנה האחרונה', 'q2'], ['לפני 1–7 שנים', 'q2'], ['לפני יותר מ-7 שנים', 'old']] },
      q2: { b: 'יש ברשותך תיעוד רפואי מהאירוע?', o: [['כן, יש תיעוד', 'q3'], ['עוד לא פניתי לרופא', 'q3']] },
      q3: { b: 'האם את/ה מיוצג/ת כיום על ידי עורך דין אחר?', o: [['לא, מחפש/ת ייצוג', 'ok'], ['כן, מיוצג/ת', 'rep']] },
      ok: { b: 'תודה! נראה שיש בסיס לבדיקה ✓ עורכת הדין תחזור אליך עד מחר, ואפשר גם לקבוע שיחה ביומן שלה כבר עכשיו.', e: ['🟢 ליד חם סומן בדשבורד', '📊 הפרטים נכנסו לגיליון הלידים', '📧 הליד ייכלל בדוח הבוקר'] },
      old: { b: 'תודה על הפנייה. אירוע מלפני יותר מ-7 שנים כנראה כבר התיישן, ולכן לא נוכל לעזור הפעם. בהצלחה!', e: ['⚪ סומן כלא רלוונטי: התיישנות'] },
      rep: { b: 'תודה! מכיוון שכבר יש לך ייצוג, לא נוכל לטפל בתיק. בהצלחה!', e: ['⚪ סומן כלא רלוונטי: כבר מיוצג'] },
    },
  },
  {
    id: 'music', label: 'מוזיקה לחתונה', name: 'מוזיקה לאירועים לדוגמה',
    nodes: {
      root: { b: 'מזל טוב! 🎉 אני עוזר לתכנן את המוזיקה לחתונה. איזה סגנון אתם אוהבים?', o: [['ים תיכוני ושירי מסיבה', 's2'], ['פופ ולהיטים מחו״ל', 's2'], ['קצת מהכול', 's2']] },
      s2: { b: 'ולכניסה לחופה? יש שיר שאתם כבר אוהבים?', o: [['עוד לא החלטנו', 's3'], ['יש לנו שיר', 's3']] },
      s3: { b: 'בניתי לכם 3 פלייליסטים: קבלת פנים, חופה ורחבה 🎶 ומצאתי 2 די ג׳ייז באזור שלכם שמתאימים לסגנון.', e: ['🎵 3 פלייליסטים נוצרו', '🤝 הותאמו די ג׳ייז לפי סגנון ואזור'], o: [['לשלוח סיכום לדי ג׳יי', 's4']] },
      s4: { b: 'נשלח ✓ הדי ג׳יי קיבל סיכום עם הסגנון, השירים והפרטים, ויחזור אליכם.', e: ['📄 סיכום נשלח לדי ג׳יי'] },
    },
  },
]

/* Admin side: the owner writes to the same bot and gets numbers back. All numbers are invented. */
const ADMIN: Record<string, Record<string, Node>> = {
  salon: {
    root: { b: 'בוקר טוב 👋 זיהיתי שזה המספר של המנהלת. מה להציג?', o: [['📅 תורים היום', 'today'], ['📊 סיכום שבוע', 'week'], ['🔔 מי לא אישר הגעה?', 'pend']] },
    today: { b: '📅 היום 9 תורים:\n• 10:00 תספורת\n• 11:30 צבע + פן\n• 13:30 תספורת גברים\n…ועוד 6\nשעות פנויות: 15:00, 18:30', o: [['📊 סיכום שבוע', 'week'], ['🔔 מי לא אישר הגעה?', 'pend']] },
    week: { b: '📊 7 ימים אחרונים:\n• 63 שיחות עם לקוחות\n• 41 תורים נקבעו דרך הבוט\n• 12 תורים הוזזו בלי טלפון\n• 2 אי-הגעות (ירידה מ-7)', o: [['🔔 מי לא אישר הגעה?', 'pend']] },
    pend: { b: '🔔 2 לקוחות עוד לא אישרו את התור של מחר. שלחתי להם תזכורת נוספת ✓', e: ['🔔 תזכורת נשלחה ל-2 לקוחות'] },
  },
  clinic: {
    root: { b: 'שלום 👋 זיהיתי את המספר של המטפלת. מה להציג?', o: [['📅 היומן למחר', 'tom'], ['📊 סיכום חודש', 'month'], ['⏳ רשימת המתנה', 'wait']] },
    tom: { b: '📅 מחר 7 טיפולים, 9:00–18:00.\n2 מטופלים חדשים מילאו טופס הרשמה ✓', o: [['⏳ רשימת המתנה', 'wait'], ['📊 סיכום חודש', 'month']] },
    month: { b: '📊 30 ימים אחרונים:\n• 118 שיחות\n• 74 תורים נקבעו או הוזזו בבוט\n• 9 ביטולים, 8 מהם מולאו מרשימת ההמתנה', o: [['⏳ רשימת המתנה', 'wait']] },
    wait: { b: '⏳ 4 ממתינים לתור מוקדם. כשתור יתפנה, אציע אותו לראשון ברשימה.', e: ['📋 רשימת ההמתנה עודכנה'] },
  },
  studio: {
    root: { b: 'היי 💪 זיהיתי את המספר של המאמן. מה להציג?', o: [['🏋️ תפוסה השבוע', 'occ'], ['🎟️ כרטיסיות שנגמרות', 'cards'], ['📊 סיכום חודש', 'month']] },
    occ: { b: '🏋️ תפוסה השבוע: 86%\nהכי מלא: כוח ב-19:00 (מלא כל ערב)\nהכי פנוי: פילאטיס ב-8:00', o: [['🎟️ כרטיסיות שנגמרות', 'cards']] },
    cards: { b: '🎟️ ל-5 מתאמנים נשארו פחות מ-2 אימונים. לשלוח להם קישור לחידוש?', o: [['כן, לשלוח', 'sent']] },
    sent: { b: 'נשלח ✓ אעדכן כשמישהו מחדש.', e: ['💳 5 קישורי חידוש נשלחו'] },
    month: { b: '📊 החודש: 212 הרשמות דרך הבוט, 14 כרטיסיות חודשו אוטומטית.', o: [['🎟️ כרטיסיות שנגמרות', 'cards']] },
  },
  leads: {
    root: { b: 'בוקר טוב 👋 זיהיתי את המספר של עורכת הדין. פקודות: דוח · דוח 7 · לידים', o: [['דוח', 'd1'], ['דוח 7', 'd7'], ['לידים', 'list']] },
    d1: { b: '📊 סיכום לידים (24 שעות אחרונות):\n• סה״כ פניות: 14\n• ✅ מתאימים: 5\n• 📅 מהם נקבעה פגישה: 3\n• ❌ לא מתאימים: 6 (סיבה מובילה: התיישנות)\n• ⏳ נטשו באמצע: 3', o: [['דוח 7', 'd7'], ['לידים', 'list']] },
    d7: { b: '📊 סיכום לידים (7 ימים אחרונים):\n• סה״כ פניות: 86\n• ✅ מתאימים: 27 (31%)\n• 📅 מהם נקבעה פגישה: 15\n• ⏳ נטשו באמצע: 11', o: [['לידים', 'list']] },
    list: { b: '✅ הלידים המתאימים האחרונים:\n1. ליד לדוגמה א׳ · תאונת דרכים · 📅 נקבעה פגישה\n2. ליד לדוגמה ב׳ · תאונת עבודה\n3. ליד לדוגמה ג׳ · רשלנות רפואית', e: ['🔗 קישור ללוח הלידים נשלח'] },
  },
  music: {
    root: { b: 'היי 🎧 זיהיתי את המספר של המנהל. מה להציג?', o: [['💍 זוגות החודש', 'cpl'], ['🎵 שירים פופולריים', 'top'], ['🤝 לידים לדי ג׳ייז', 'dj']] },
    cpl: { b: '💍 החודש 23 זוגות תכננו מוזיקה עם הבוט. 17 סיימו את כל השאלות.', o: [['🎵 שירים פופולריים', 'top']] },
    top: { b: '🎵 הסגנונות הכי מבוקשים החודש:\n1. ים תיכוני\n2. להיטי מסיבה\n3. פופ מחו״ל', o: [['🤝 לידים לדי ג׳ייז', 'dj']] },
    dj: { b: '🤝 נשלחו 31 סיכומים לדי ג׳ייז החודש. 4 מהם עוד לא חזרו לזוג.', e: ['🔔 תזכורת נשלחה לדי ג׳ייז'] },
  },
}

type Msg = { from: 'b' | 'c'; t: string }

const clock = () => { const d = new Date(); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` }

function Demo({ flowId, setFlowId }: { flowId: string; setFlowId: (id: string) => void }) {
  const flow = FLOWS.find((f) => f.id === flowId) ?? FLOWS[0]
  const [admin, setAdmin] = useState(false)
  const nodes = admin ? ADMIN[flow.id] : flow.nodes
  const [msgs, setMsgs] = useState<(Msg & { at: string })[]>([])
  const [events, setEvents] = useState<string[]>([])
  const [opts, setOpts] = useState<[string, string][]>([])
  const [typing, setTyping] = useState(false)
  const [done, setDone] = useState(false)
  const token = useRef(0)
  const timers = useRef<number[]>([])
  const box = useRef<HTMLDivElement>(null)

  const later = (fn: () => void, ms: number, t: number) => {
    timers.current.push(window.setTimeout(() => token.current === t && fn(), ms))
  }

  const go = useCallback((id: string, label: string | null) => {
    const t = token.current
    const node = nodes[id]
    if (label) setMsgs((m) => [...m, { from: 'c', t: label, at: clock() }])
    setOpts([])
    setTyping(true)
    later(() => {
      setTyping(false)
      setMsgs((m) => [...m, { from: 'b', t: node.b.replace('{x}', label ?? ''), at: clock() }])
      ;(node.e ?? []).forEach((e, i) => later(() => setEvents((v) => [...v, e]), 350 * (i + 1), t))
      setOpts(node.o ?? [])
      setDone(!node.o?.length)
    }, label ? 1000 : 600, t)
  }, [nodes])

  const start = useCallback(() => {
    token.current++
    timers.current.forEach(clearTimeout)
    timers.current = []
    setMsgs([]); setEvents([]); setOpts([]); setDone(false)
    go('root', null)
  }, [go])

  useEffect(() => { start(); return () => { token.current++; timers.current.forEach(clearTimeout) } }, [start])
  useEffect(() => { const b = box.current; if (b) b.scrollTo({ top: b.scrollHeight, behavior: 'smooth' }) }, [msgs, typing, opts])

  return (
    <div>
      <div className="v2-scroll -mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="סוג עסק">
        {FLOWS.map((f) => (
          <button key={f.id} type="button" role="tab" aria-pressed={f.id === flow.id} aria-selected={f.id === flow.id} onClick={() => setFlowId(f.id)} className="v2-chip flex-none">{f.label}</button>
        ))}
      </div>
      <div className="mt-4 flex flex-col items-center gap-5 sm:flex-row sm:items-start">
        <div className="v2-phone w-full max-w-[19.5rem] flex-none">
          <div className="v2-screen">
            <div className="v2-island" aria-hidden="true" />
            <div className="v2-wahead">
              <span className="text-2xl leading-none text-[#007aff]" aria-hidden="true">‹</span>
              <div className={`flex h-9 w-9 flex-none items-center justify-center rounded-full text-sm font-semibold text-white ${admin ? 'bg-[#111b21]' : 'bg-[#25d366]'}`}>{admin ? '⚙' : flow.name[0]}</div>
              <div className="min-w-0 flex-1 leading-tight"><div className="truncate text-[0.95rem] font-semibold">{flow.name}</div><div className="text-xs text-[#667781]">{typing ? 'מקליד…' : admin ? 'מצב מנהל · רק המספר שלכם' : 'סוכן AI · מחובר'}</div></div>
            </div>
            <div ref={box} className="v2-chat v2-scroll h-[20rem] space-y-1.5 overflow-y-auto px-3 py-3" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.from === 'b' ? 'justify-start' : 'justify-end'}`}>
                  <div className={`v2-pop v2-bub ${m.from === 'b' ? 'in' : 'out'}`}>
                    <span className="whitespace-pre-line">{m.t}</span>
                    <span className="v2-meta">{m.at}{m.from === 'c' && <b className="text-[#53bdeb]"> ✓✓</b>}</span>
                  </div>
                </div>
              ))}
              {typing && <div className="flex justify-start"><div className="v2-bub in flex gap-1 !px-4 !py-3"><i className="v2-dot" /><i className="v2-dot" style={{ animationDelay: '.15s' }} /><i className="v2-dot" style={{ animationDelay: '.3s' }} /></div></div>}
              {(opts.length > 0 || done) && (
                <div className="flex flex-wrap justify-end gap-1.5 pt-1">
                  {opts.map(([label, next]) => <button key={label} type="button" onClick={() => go(next, label)} className="v2-reply v2-pop">{label}</button>)}
                  {done && (
                    <>
                      <button type="button" onClick={start} className="v2-reply v2-pop">↺ להתחיל מחדש</button>
                      {!admin && <button type="button" onClick={() => setAdmin(true)} className="v2-reply v2-pop">⚙ ומה רואה המנהל?</button>}
                      <a href={wa(`היי, ראיתי באתר את הדמו של ${flow.label} ואשמח לבוט כזה לעסק שלי`)} target="_blank" rel="noreferrer" className="v2-reply v2-pop !bg-[#d9fdd3]">רוצים בוט כזה? ←</a>
                    </>
                  )}
                </div>
              )}
            </div>
            <div className="v2-input" aria-hidden="true"><span className="text-xl text-[#007aff]">+</span><span className="flex-1 rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs text-[#8696a0]">בחרו תשובה למעלה</span></div>
          </div>
        </div>
        <div className="w-full max-w-[19.5rem] sm:max-w-[15rem]">
          <div className="v2-seg" role="group" aria-label="צד בשיחה">
            <button type="button" aria-pressed={!admin} onClick={() => setAdmin(false)}>לקוח</button>
            <button type="button" aria-pressed={admin} onClick={() => setAdmin(true)}>מנהל</button>
          </div>
          <p className="mt-2 text-xs v2-muted">{admin ? 'בעל העסק כותב לאותו בוט ומקבל נתונים, דוחות ולידים.' : 'כך הלקוחות שלכם מדברים עם הבוט.'}</p>
          <div className="v2-card mt-4 p-4">
            <div className="text-sm font-semibold">מאחורי הקלעים</div>
            <p className="mt-1 text-xs v2-muted">מה הבוט מעדכן אצלכם במערכות, בזמן השיחה</p>
            <ul className="mt-3 space-y-2 text-sm">
              {events.length === 0 && <li className="rounded-xl border border-dashed border-black/15 px-3 py-2 text-xs v2-muted">לחצו על תשובה בשיחה</li>}
              {events.map((e, i) => <li key={i} className="v2-pop rounded-xl bg-white/70 px-3 py-2">{e}</li>)}
            </ul>
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs v2-muted">דמו להמחשה. השמות, המספרים והשעות בדויים.</p>
    </div>
  )
}

/* ---------- Content ---------- */
const USES = [
  { id: 'salon', t: 'מספרות וקוסמטיקה', b: ['עונה על מחירים ושעות', 'קובע ומזיז תורים לבד', 'שולח תזכורות ומצמצם אי-הגעה'] },
  { id: 'clinic', t: 'קליניקות ומטפלים', b: ['ביטול והזזת תורים בלי טלפון', 'רשימת המתנה שמתמלאת לבד', 'טפסים ותזכורות לפני טיפול'] },
  { id: 'studio', t: 'סטודיו ואימונים', b: ['הרשמה לאימונים וכרטיסייה', 'תשלום וחידוש בקישור', 'מעקב התקדמות ושיאים'] },
  { id: 'leads', t: 'משרדים ונותני שירות', b: ['שאלות סינון בכפתורים', 'ליד חם מגיע אליכם, השאר מקבלים תשובה מנומסת', 'דוח לידים כל בוקר'] },
  { id: 'music', t: 'אירועים ומוזיקה', b: ['שיחה עם הזוג על הסגנון', 'פלייליסטים והתאמת ספקים', 'סיכום מסודר שנשלח לספק'] },
]

const TRUST = [
  { t: 'עונה מהמידע שלכם', d: 'הבוט בנוי לענות מתוך המידע של העסק. מה שהוא לא יודע, הוא מעביר אליכם.' },
  { t: 'מעביר לנציג כשצריך', d: 'שאלה מורכבת או לקוח שמבקש אדם? השיחה עוברת אליכם.' },
  { t: 'אתם רואים הכול', d: 'כל השיחות והלידים במקום אחד, ודוח מסודר למייל או לגיליון.' },
  { t: 'מתחבר למה שיש לכם', d: 'וואטסאפ, יומן, CRM, גיליונות, Slack ומערכות תשלום.' },
]

type Card = { title: string; short: string; desc: string; visual: React.ReactNode }

function MiniChat({ lines, tone }: { lines: [string, 'b' | 'c'][]; tone: string }) {
  return (
    <div className="flex h-full w-full flex-col justify-center gap-2 p-5" style={{ background: tone }}>
      {lines.map(([t, f], i) => (
        <div key={i} className={`flex ${f === 'b' ? 'justify-start' : 'justify-end'}`}>
          <span className={`rounded-2xl px-3 py-1.5 text-xs shadow-sm ${f === 'b' ? 'bg-white text-[#111b21]' : 'bg-[#d9fdd3] text-[#111b21]'}`}>{t}</span>
        </div>
      ))}
    </div>
  )
}

const NEW_PROJECTS: Card[] = [
  {
    title: 'בוט סינון לידים למשרד עורכי דין',
    short: 'שואל שאלות סינון בכפתורים, מסמן לידים חמים ושולח דוח כל בוקר.',
    desc: 'בוט וואטסאפ שמקבל פניות ממודעות, שואל כמה שאלות סינון בכפתורים ומזהה מי רלוונטי למשרד. ליד חם מקבל הצעה לקבוע שיחה, וליד לא רלוונטי מקבל תשובה מנומסת. כל הלידים נכנסים לדשבורד ולגיליון, ועורכת הדין מקבלת דוח מסודר כל בוקר.',
    visual: <MiniChat tone="#075e54" lines={[['מתי התרחש האירוע?', 'b'], ['בשנה האחרונה', 'c'], ['יש תיעוד רפואי?', 'b'], ['כן', 'c'], ['🟢 ליד חם נשלח לעורכת הדין', 'b']]} />,
  },
  {
    title: 'סוכן AI לתכנון מוזיקה לחתונה',
    short: 'משוחח עם הזוג, בונה פלייליסטים ומתאים די ג׳יי לפי סגנון ואזור.',
    desc: 'סוכן AI בוואטסאפ שמשוחח עם זוגות על המוזיקה שהם אוהבים, בונה פלייליסטים לקבלת פנים, לחופה ולרחבה, ממליץ על די ג׳ייז לפי סגנון ואזור, ושולח לדי ג׳יי סיכום מסודר. כולל דשבורד עם נתוני שימוש.',
    visual: <MiniChat tone="#1f2c34" lines={[['איזה סגנון אתם אוהבים?', 'b'], ['ים תיכוני ומסיבה', 'c'], ['🎵 בניתי לכם 3 פלייליסטים', 'b'], ['🤝 מצאתי 2 די ג׳ייז באזור', 'b']]} />,
  },
]

function useReveal() {
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add('in'), io.unobserve(e.target))), { threshold: 0.15 })
    document.querySelectorAll('.v2-r').forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [])
}

const btn = 'inline-flex items-center justify-center rounded-full px-7 py-3 text-base font-medium transition'
const field = 'v2-field'
const H2 = 'pv-big text-[clamp(2rem,4.5vw,3.25rem)]'


const Chev = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" /></svg>

function Header({ tryFlow }: { tryFlow: (id: string) => void }) {
  const [on, setOn] = useState(false)
  const [drop, setDrop] = useState(false)
  const [menu, setMenu] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const s = () => setOn(window.scrollY > 12)
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { setDrop(false); setMenu(false) } }
    const c = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setDrop(false) }
    s(); window.addEventListener('scroll', s, { passive: true }); window.addEventListener('keydown', k); document.addEventListener('click', c)
    return () => { window.removeEventListener('scroll', s); window.removeEventListener('keydown', k); document.removeEventListener('click', c) }
  }, [])
  const pick = (id: string) => { setDrop(false); setMenu(false); tryFlow(id) }
  const links: [string, string][] = [['#portfolio', 'מה כבר בנינו'], ['#process', 'איך עובדים'], ['#faq', 'שאלות נפוצות']]
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 md:pt-5">
      <div className={`v2-nav mx-auto max-w-6xl rounded-[1.75rem] px-3 py-2 md:rounded-full ${on || menu ? 'on' : ''}`}>
        <div className="flex items-center justify-between">
          <a href="#top" className="flex items-center gap-2 ps-2 text-lg font-bold tracking-tight"><img src="/icon.svg" alt="" width="28" height="28" />SochenAI</a>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="ראשי">
            <div ref={wrap} className="relative" onMouseEnter={() => setDrop(true)} onMouseLeave={() => setDrop(false)}>
              <button type="button" className="v2-link" aria-expanded={drop} aria-haspopup="true" onClick={() => setDrop((d) => !d)}>פתרונות<Chev /></button>
              {drop && (
                <div className="absolute right-0 top-full pt-2">
                  <div className="v2-drop v2-card w-[22rem] p-2 shadow-[0_20px_50px_-20px_rgba(17,27,33,.35)]">
                    {USES.map((u) => (
                      <button key={u.id} type="button" onClick={() => pick(u.id)} className="block w-full rounded-xl px-3 py-2.5 text-right hover:bg-white/70">
                        <div className="font-bold">{u.t}</div>
                        <div className="text-sm v2-muted">{u.b[0]} · לנסות בדמו</div>
                      </button>
                    ))}
                    <a href="#uses" onClick={() => setDrop(false)} className="mt-1 block rounded-xl bg-white/60 px-3 py-2.5 text-sm font-semibold text-[#008069]">כל הפתרונות, גם מעבר לוואטסאפ ←</a>
                  </div>
                </div>
              )}
            </div>
            {links.map(([h, t]) => <a key={h} href={h} className="v2-link">{t}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <a href="#demo" className="hidden px-2 text-sm font-medium text-[#3b4a54] hover:text-[#111b21] lg:inline">לנסות דמו</a>
            <a href={wa(OPENING)} target="_blank" rel="noreferrer" className={`${btn} v2-solid px-5 py-2.5 text-sm `}>דברו איתנו</a>
            <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/70 lg:hidden" aria-label="תפריט" aria-expanded={menu} onClick={() => setMenu((m) => !m)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={menu ? 'M6 6l12 12M18 6L6 18' : 'M4 7h16M4 12h16M4 17h16'} strokeLinecap="round" /></svg>
            </button>
          </div>
        </div>
        {menu && (
          <nav className="v2-drop border-t border-[#e9edef] px-2 pb-2 pt-3 lg:hidden" aria-label="תפריט נייד">
            <div className="px-2 text-xs font-bold v2-muted">פתרונות · לנסות בדמו</div>
            <div className="mt-1 grid grid-cols-2 gap-1">
              {USES.map((u) => <button key={u.id} type="button" onClick={() => pick(u.id)} className="rounded-xl px-3 py-2.5 text-right text-[0.95rem] hover:bg-white/70">{u.t}</button>)}
            </div>
            <div className="mt-2 border-t border-[#e9edef] pt-2">
              {[['#uses', 'כל הפתרונות'] as [string, string], ...links].map(([h, t]) => <a key={h} href={h} onClick={() => setMenu(false)} className="block rounded-xl px-3 py-3 text-base font-medium hover:bg-white/70">{t}</a>)}
            </div>
          </nav>
        )}
      </div>
    </header>
  )
}

function Rail({ cards }: { cards: Card[] }) {
  const ref = useRef<HTMLElement>(null)
  const view = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const p = useProgress(ref)
  const [dist, setDist] = useState(0)
  useEffect(() => {
    const m = () => { if (track.current && view.current) setDist(Math.max(0, track.current.offsetWidth - view.current.clientWidth)) }
    m()
    const ro = new ResizeObserver(m)
    if (track.current) ro.observe(track.current)
    if (view.current) ro.observe(view.current)
    return () => ro.disconnect()
  }, [])
  const x = clamp((p - 0.04) / 0.9) * dist
  return (
    <section ref={ref} id="portfolio" className="relative" style={{ height: `calc(100svh + ${Math.round(dist * 1.15)}px)` }}>
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden pt-16">
        <div className="mx-auto w-full max-w-6xl px-5">
          <div className="flex items-end justify-between gap-4">
            <h2 className={H2}>מה כבר <span style={{ color: BLUE }}>בנינו</span></h2>
            <span className="pb-2 text-sm v2-muted">המשיכו לגלול ←</span>
          </div>
          <div className="mt-4 h-1 overflow-hidden rounded-full bg-[#e9edef]"><div className="h-full rounded-full bg-[#25d366]" style={{ width: `${(dist ? x / dist : 0) * 100}%` }} /></div>
        </div>
        <div className="mx-auto mt-6 w-full max-w-6xl px-5">
          <div ref={view}>
            <div ref={track} className="flex w-max items-start gap-4 will-change-transform" style={{ transform: `translate3d(${x}px,0,0)` }}>
              {cards.map((c) => (
                <details key={c.title} className="v2-card w-[80vw] max-w-[22rem] flex-none overflow-hidden md:w-[22rem]">
                  <summary>
                    <div className="h-40 overflow-hidden md:h-44" dir="ltr" aria-hidden="true">{c.visual}</div>
                    <div className="p-5">
                      <h3 className="text-lg font-bold">{c.title}</h3>
                      <p className="mt-1.5 v2-muted">{c.short}</p>
                      <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#008069]"><span className="v2-plus">+</span>עוד פרטים</span>
                    </div>
                  </summary>
                  <p className="border-t border-[#e9edef] px-5 pb-5 pt-3 text-[0.95rem] leading-relaxed v2-muted">{c.desc}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function V2() {
  useReveal()
  const [flowId, setFlowId] = useState('salon')
  const [form, setForm] = useState({ name: '', business: '', help: '' })
  const href = wa(buildMessage(form))
  const cards: Card[] = [
    ...NEW_PROJECTS,
    ...projects.map((p) => ({ title: p.title, short: SHORT[p.title] ?? '', desc: p.desc, visual: <Thumb p={p} /> })),
  ]
  const tryFlow = (id: string) => { setFlowId(id); document.getElementById('demo')?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }

  return (
    <div className="v2">
      <Header tryFlow={tryFlow} />

      <main>
        <section id="top" className="px-5 pb-16 pt-28 md:pt-32">
          <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
            <div>
              <span className="v2-chip inline-flex items-center gap-2 !py-1 text-sm font-medium text-[#008069]"><i className="h-2 w-2 rounded-full bg-[#25d366]" />סוכני AI לוואטסאפ ולעסק</span>
              <h1 className="pv-big mt-5 text-[clamp(2.4rem,5.4vw,4.25rem)]">העבודה החוזרת בעסק שלכם? <span style={{ color: BLUE }}>שתעשה את עצמה</span></h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed v2-muted md:text-xl">אנחנו בונים סוכני AI ואוטומציות שעונים ללקוחות, קובעים תורים, מוציאים קבלות ועוקבים אחרי הוצאות. ואתם תעשו את מה שאתם טובים בו באמת.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={wa(OPENING)} target="_blank" rel="noreferrer" className={`${btn} v2-pulse v2-solid `}>לשיחת היכרות ללא עלות ←</a>
                <a href="#uses" className={`${btn} v2-glassbtn`}>למי זה מתאים</a>
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm v2-muted">
                <li>✓ עונה 24/7</li><li>✓ מתחבר למערכות שלכם</li><li>✓ מעביר לנציג כשצריך</li>
              </ul>
            </div>
            <div id="demo" className="v2-card p-4 md:p-6">
              <div className="mb-3 text-sm font-semibold">נסו בעצמכם: בחרו סוג עסק ולחצו על תשובה</div>
              <Demo flowId={flowId} setFlowId={setFlowId} />
            </div>
          </div>
        </section>

        <section className="px-5 py-16">
          <p className="v2-r pv-big mx-auto max-w-4xl text-center text-[clamp(1.8rem,4vw,3rem)]">כל הודעה שמחכה לתשובה<br /><span style={{ color: CORAL }}>היא לקוח שמתלבט אם לחכות.</span></p>
        </section>

        <section id="uses" className="px-5 py-16">
          <div className="mx-auto max-w-6xl">
            <h2 className={`v2-r ${H2}`}>מה זה עושה <span style={{ color: BLUE }}>בעסק שלכם?</span></h2>
            <p className="v2-r mt-3 text-lg v2-muted">כמה דוגמאות. כל בוט נבנה לפי התהליכים שלכם.</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {USES.map((u) => (
                <div key={u.id} className="v2-r v2-card flex flex-col p-6">
                  <h3 className="text-xl font-bold">{u.t}</h3>
                  <ul className="mt-3 flex-1 space-y-1.5 v2-muted">{u.b.map((x) => <li key={x}>• {x}</li>)}</ul>
                  <button type="button" onClick={() => tryFlow(u.id)} className="mt-5 self-start text-sm font-bold text-[#008069] hover:underline">לנסות בדמו ↑</button>
                </div>
              ))}
              <div className="v2-r v2-card v2-dark flex flex-col p-6">
                <h3 className="text-xl font-bold">ומעבר לוואטסאפ</h3>
                <ul className="mt-3 space-y-2 text-white/85">{services.slice(1).map((s) => <li key={s.t}><b className="text-white">{s.t}:</b> {s.d}</li>)}</ul>
              </div>
            </div>
          </div>
        </section>

        <section id="impact" className="v2-band mx-3 my-10 rounded-[2rem] md:mx-6">
          <Week accent="#25d366" />
        </section>

        <section className="px-5 py-16">
          <div className="mx-auto max-w-6xl">
            <h2 className={`v2-r ${H2}`}>בוט שאפשר <span style={{ color: BLUE }}>לסמוך עליו</span></h2>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRUST.map((x) => (
                <div key={x.t} className="v2-r v2-card p-6">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#e7fce3] text-[#008069]">✓</div>
                  <h3 className="mt-4 text-lg font-bold">{x.t}</h3>
                  <p className="mt-1.5 v2-muted">{x.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <Rail cards={cards} />

        <section id="process" className="px-5 py-16">
          <div className="mx-auto max-w-6xl">
            <h2 className={`v2-r ${H2}`}>איך <span style={{ color: BLUE }}>עובדים איתנו?</span></h2>
            <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {steps.map((s, i) => (
                <li key={s.t} className="v2-r v2-card flex gap-4 p-5">
                  <span className="pv-big text-3xl" style={{ color: CORAL }}>{i + 1}</span>
                  <div><h3 className="font-bold">{s.t}</h3><p className="mt-1 text-sm v2-muted">{s.d}</p></div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="faq" className="px-5 py-16">
          <div className="mx-auto max-w-3xl">
            <h2 className={`v2-r ${H2}`}>שאלות נפוצות</h2>
            <div className="mt-8 divide-y divide-[#e9edef] border-y border-[#e9edef]">
              {faqs.map((f) => (
                <details key={f.q} className="py-4">
                  <summary className="flex items-center justify-between gap-4 text-lg font-bold">{f.q}<span className="v2-plus text-2xl text-[#008069]">+</span></summary>
                  <p className="mt-3 leading-relaxed v2-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section id="contact" className="px-5 py-16">
          <div className="v2-r v2-card mx-auto max-w-xl p-7 text-center md:p-10">
            <h2 className="pv-big text-[clamp(1.8rem,4vw,2.6rem)]">רוצים לבדוק מה AI יכול <span style={{ color: BLUE }}>לחסוך אצלכם?</span></h2>
            <form className="mt-7 space-y-4 text-right" onSubmit={(e) => { e.preventDefault(); window.open(href, '_blank', 'noopener') }}>
              <label className="block text-sm font-medium">שם<input name="name" autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} /></label>
              <label className="block text-sm font-medium">שם העסק<input name="business" autoComplete="organization" value={form.business} onChange={(e) => setForm({ ...form, business: e.target.value })} className={field} /></label>
              <label className="block text-sm font-medium">במה נוכל לעזור?<input name="help" autoComplete="off" value={form.help} onChange={(e) => setForm({ ...form, help: e.target.value })} className={field} /></label>
              <button type="submit" tabIndex={-1} aria-hidden="true" className="sr-only">שליחה</button>
              <a href={href} target="_blank" rel="noopener noreferrer" className={`${btn} w-full v2-solid `}>שליחה בוואטסאפ</a>
            </form>
          </div>
        </section>
      </main>

      <footer className="px-5 py-8 text-center text-sm v2-muted">© {new Date().getFullYear()} SochenAI | פתרונות עסקיים עם סוכני AI</footer>

      <a href={wa(OPENING)} target="_blank" rel="noreferrer" aria-label="שלחו הודעה בוואטסאפ" className="fixed bottom-[calc(2.25rem+env(safe-area-inset-bottom))] left-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25d366] text-white shadow-lg transition hover:scale-110">
        <svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><path d="M20.5 3.5A11.8 11.8 0 0 0 12 0C5.4 0 .1 5.3.1 11.9c0 2.1.6 4.1 1.6 5.9L0 24l6.4-1.7a11.9 11.9 0 0 0 5.6 1.4c6.6 0 11.9-5.3 11.9-11.9 0-3.2-1.2-6.1-3.4-8.3zM12 21.7c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.8 1 1-3.7-.2-.4a9.800 9.800 0 0 1-1.500-5.200c0-5.400 4.400-9.800 9.900-9.800 2.600 0 5.100 1 6.900 2.900a9.700 9.700 0 0 1 2.900 6.900c0 5.400-4.400 9.900-9.800 9.900zm5.400-7.400c-.3-.1-1.800-.9-2-1s-.5-.1-.7.1-.8 1-1 1.200-.4.200-.7.100a8 8 0 0 1-4-3.500c-.3-.5.300-.5.900-1.600.1-.2 0-.4 0-.5l-.9-2.200c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.100-.8.400s-1 1-1 2.500 1.100 2.900 1.200 3.100c.1.200 2.100 3.200 5.100 4.500 1.900.8 2.600.9 3.500.7.600-.1 1.800-.7 2-1.400.3-.7.300-1.300.2-1.400s-.3-.2-.6-.3z" /></svg>
      </a>
    </div>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><V2 /></StrictMode>)
