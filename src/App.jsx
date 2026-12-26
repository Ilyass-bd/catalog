import { useEffect, useRef, useState } from 'react'
import config from '../site.config.json'
import { strings } from './i18n.js'

const languages = { fr: ['FR', 'Français'], en: ['EN', 'English'], ar: ['ع', 'العربية'] }
const read = (key) => { try { return localStorage.getItem(key) } catch { return null } }
const write = (key, value) => { try { localStorage.setItem(key, value) } catch { /* private browsing */ } }
const firstLang = () => [read('catalog-lang'), ...navigator.languages].map((c) => c?.slice(0, 2)).find((c) => strings[c]) ?? 'fr'
const firstDark = () => (read('catalog-theme') ?? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark'

const whatsapp = (text) => `https://wa.me/${config.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
const mail = (subject, body) => `mailto:${config.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
const shot = (site) => `${import.meta.env.BASE_URL}shots/${site.id}.webp`

export default function App() {
  const [lang, setLang] = useState(firstLang)
  const [dark, setDark] = useState(firstDark)
  const [chosen, setChosen] = useState('restaurant')
  const [goal, setGoal] = useState('all')
  const [copied, setCopied] = useState(false)
  const ask = useRef(null)
  const t = strings[lang]
  const site = config.sites.find((s) => s.id === chosen)
  const hello = t.hello.replace('{n}', config.name)
  const helloSite = t.helloSite.replace('{n}', config.name).replace('{s}', site.name)
  const subjectSite = t.subjectSite.replace('{s}', site.name)
  const copy = () => navigator.clipboard.writeText(config.email).then(() => setCopied(true), () => {})

  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.title = `${config.name}, ${config.role[lang]}`
  }, [lang])
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    document.querySelector('meta[name="theme-color"]').content = dark ? '#13121a' : '#f7f6fb'
  }, [dark])

  return (
    <>
      <a className="skip" href="#main">{t.skip}</a>
      <header className="top">
        <span className="me"><img src={`${import.meta.env.BASE_URL}logo.svg`} alt="" width="30" height="30" /><span><bdi>{config.name}</bdi><small>{config.role[lang]}</small></span></span>
        <div className="tools">
          <div role="group" aria-label={t.language} className="languages">
            {Object.entries(languages).map(([code, [label, full]]) => <button key={code} lang={code} aria-label={full} aria-pressed={lang === code} onClick={() => { setLang(code); write('catalog-lang', code) }}>{label}</button>)}
          </div>
          <button className="theme" aria-label={t.darkMode} aria-pressed={dark} onClick={() => { setDark(!dark); write('catalog-theme', dark ? 'light' : 'dark') }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.5 1.5M6.5 17.5L5 19" /></> : <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" />}
            </svg>
          </button>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="pick wrap" aria-labelledby="pick-title">
          <h1 id="pick-title">{t.ask} <strong>{t.askBold}</strong></h1>
          <div className="trades" role="group" aria-labelledby="pick-title">
            {config.sites.map((s) => <button key={s.id} aria-pressed={s.id === chosen} onClick={() => setChosen(s.id)} style={{ '--c': s.color, '--i': s.ink }}>{s.trade[lang]}</button>)}
          </div>
          <div className="stage" style={{ '--c': site.color, '--i': site.ink }} aria-live="polite">
            <img key={site.id} src={shot(site)} alt={t.shot.replace('{s}', site.name)} width="480" height="1040" />
            <div>
              <h2><bdi>{site.name}</bdi></h2>
              <ul>{site.gets[lang].map((g) => <li key={g}>{g}</li>)}</ul>
              <a className="solid" href={site.url} target="_blank" rel="noreferrer">{t.demo}</a>
              <button className="line" aria-haspopup="dialog" onClick={() => { setCopied(false); ask.current.showModal() }}>{t.same}</button>
            </div>
          </div>
        </section>

        <section aria-labelledby="street-title">
          <div className="wrap">
            <h2 id="street-title" className="big">{t.street} <strong>{t.streetBold}</strong></h2>
            <p className="missing" id="missing">{t.missing}</p>
            <div className="goals" role="group" aria-labelledby="missing">
              {Object.entries(t.goals).map(([key, label]) => <button key={key} aria-pressed={goal === key} onClick={() => setGoal(key)}>{label}</button>)}
            </div>
          </div>
          <ul className="street">
            {config.sites.filter((s) => goal === 'all' || s.goal === goal).map((s) => (
              <li key={s.id} style={{ '--c': s.color, '--i': s.ink }}>
                <div>
                  <h3><bdi>{s.name}</bdi></h3>
                  <p>{s.line[lang]}</p>
                  <a href={s.url} target="_blank" rel="noreferrer" aria-label={`${t.demo}: ${s.name}`}>{t.demo}</a>
                </div>
                <img src={shot(s)} alt="" width="480" height="1040" loading="lazy" />
              </li>
            ))}
          </ul>
        </section>

        <section className="contact wrap" aria-labelledby="contact-title">
          <h2 id="contact-title" className="big">{t.contact} <strong>{t.contactBold}</strong></h2>
          <p>{t.contactText}</p>
          <div>
            <a className="solid" href={whatsapp(hello)} target="_blank" rel="noreferrer">{t.whatsapp}</a>
            {config.email && <a className="line" href={mail(t.subject, hello)}>{t.email}</a>}
          </div>
        </section>
      </main>
      <dialog ref={ask} className="ask" aria-labelledby="ask-title" onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close() }}>
        <div>
          <h2 id="ask-title">{t.how}</h2>
          <p>{subjectSite}</p>
          <a className="solid" href={whatsapp(helloSite)} target="_blank" rel="noreferrer" onClick={() => ask.current.close()}>{t.whatsapp}</a>
          {config.email && <>
            <a className="line" href={mail(subjectSite, helloSite)}>{t.email}</a>
            <p className="address"><bdi dir="ltr">{config.email}</bdi><button onClick={copy}>{copied ? t.copied : t.copy}</button></p>
          </>}
          <button className="close" onClick={() => ask.current.close()}>{t.close}</button>
        </div>
      </dialog>
      <footer className="wrap">{t.sample}</footer>
    </>
  )
}
