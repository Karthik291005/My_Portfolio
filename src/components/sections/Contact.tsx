import { useRef, useState, type FormEvent } from 'react'
import { Check, Copy, Mail, Phone } from 'lucide-react'
import { profile } from '../../content/profile'
import { BrandIcon } from '../ui/BrandIcons'
import { Reveal } from '../ui/Reveal'

function CopyEmail() {
  const [state, setCopied] = useState<'idle' | 'copied' | 'failed'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied('copied')
    } catch {
      setCopied('failed')
    }
    setTimeout(() => setCopied('idle'), 2500)
  }
  return (
    <button type="button" className="btn" onClick={copy} aria-live="polite">
      {state === 'copied' ? <Check size={17} aria-hidden="true" /> : <Copy size={17} aria-hidden="true" />}
      {{ idle: 'Copy email', copied: 'Copied', failed: 'Copy failed' }[state]}
    </button>
  )
}

export function Contact() {
  const form = useRef<HTMLFormElement>(null)
  const [opened, setOpened] = useState<'email' | 'whatsapp' | null>(null)

  const compose = () => {
    const data = new FormData(form.current!)
    const get = (name: string) => String(data.get(name) ?? '').trim()
    return {
      subject: `${get('topic')}: ${get('name')}`,
      body: `${get('message')}\n\nFrom: ${get('name')} (${get('email')})`,
    }
  }
  const sendEmail = (e: FormEvent) => {
    e.preventDefault()
    const { subject, body } = compose()
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    setOpened('email')
  }
  const sendWhatsApp = () => {
    if (!form.current?.reportValidity()) return
    const { subject, body } = compose()
    window.open(`${profile.whatsapp}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`, '_blank', 'noopener')
    setOpened('whatsapp')
  }

  return (
    <section id="contact" data-chapter="crystal" aria-labelledby="contact-title" className="py-20 md:py-28">
      <div className="wrap grid gap-12 lg:grid-cols-2 lg:gap-16">
        <Reveal>
          <h2 id="contact-title" className="text-[clamp(2.75rem,7vw,5.5rem)]">
            Let’s work together
          </h2>
          <p className="mt-5 max-w-[44ch] text-muted">
            Tell me about your project or role. I reply to every message, and email is the fastest way to reach me.
          </p>
          <a className="mt-8 inline-block border-b-2 border-accent font-serif text-[clamp(1.5rem,3vw,2.1rem)]" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <div className="mt-8 flex flex-wrap gap-3">
            <a className="btn btn-primary" href={profile.whatsapp} target="_blank" rel="noopener">
              <BrandIcon name="whatsapp" /> Chat on WhatsApp
            </a>
            <a className="btn" href={profile.phone.tel}>
              <Phone size={17} aria-hidden="true" /> {profile.phone.display}
            </a>
            <CopyEmail />
            <a className="btn" href={profile.linkedin} target="_blank" rel="noopener">
              <BrandIcon name="linkedin" size={16} /> LinkedIn
            </a>
            <a className="btn" href={profile.github} target="_blank" rel="noopener">
              <BrandIcon name="github" /> GitHub
            </a>
          </div>
          <div data-stage="crystal" className="mt-6 hidden h-56 lg:block" />
        </Reveal>

        <Reveal className="panel self-start p-6 sm:p-8">
          <form ref={form} onSubmit={sendEmail} className="grid gap-5">
            <label className="field">
              Your name
              <input name="name" required autoComplete="name" />
            </label>
            <label className="field">
              Your email
              <input name="email" type="email" required autoComplete="email" />
            </label>
            <label className="field">
              I’m looking for
              <select name="topic">
                <option>A freelance project</option>
                <option>An internship or job</option>
                <option>Something else</option>
              </select>
            </label>
            <label className="field">
              Project details
              <textarea name="message" rows={5} required />
            </label>
            <div className="flex flex-wrap gap-3">
              <button type="submit" className="btn btn-primary">
                <Mail size={17} aria-hidden="true" /> Open in email
              </button>
              <button type="button" className="btn" onClick={sendWhatsApp}>
                <BrandIcon name="whatsapp" /> Open in WhatsApp
              </button>
            </div>
            <p role="status" className="min-h-11 text-sm text-muted">
              {opened === 'email' && `Your email app should open with the message ready to send. If it doesn’t, write to ${profile.email}.`}
              {opened === 'whatsapp' && 'WhatsApp should open in a new tab with the message ready to send.'}
              {!opened && 'Your message opens in your own app, ready for you to send.'}
            </p>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
