'use client';
import { useRef, useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { WhatsAppIcon } from './BrandIcons';

type Variant = 'contact' | 'quote' | 'property';

const INTERESTS = [
  { id: 'build', label: 'Build' },
  { id: 'buy', label: 'Buy' },
  { id: 'sell', label: 'Sell' },
  { id: 'rent', label: 'Rent' },
  { id: 'other', label: 'Other' },
];

const firebaseReady = !!(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID && process.env.NEXT_PUBLIC_FIREBASE_API_KEY);

/**
 * One form for every enquiry on the site. Messages are saved to Firestore and appear in the
 * admin panel under Messages. If saving isn't possible, the visitor can send the same text
 * on WhatsApp in one tap, so no enquiry is lost.
 */
export default function EnquiryForm({
  variant, whatsapp, defaultInterest = '', propertyTitle = '', dark = false,
}: { variant: Variant; whatsapp: string; defaultInterest?: string; propertyTitle?: string; dark?: boolean }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'fallback'>('idle');
  const [interest, setInterest] = useState(INTERESTS.some((i) => i.id === defaultInterest) ? defaultInterest : '');
  const [waText, setWaText] = useState('');
  const startedAt = useRef(Date.now());

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = new FormData(form);
    const val = (k: string) => String(d.get(k) ?? '').trim();

    // Simple bot filter: a hidden field people never see, and forms filled in under 3 seconds.
    if (val('website') || Date.now() - startedAt.current < 3000) { form.reset(); setStatus('sent'); return; }

    const name = variant === 'contact' ? `${val('firstName')} ${val('lastName')}`.trim() : val('name');
    let message = val('message');
    let source = 'Contact page';
    let topic = INTERESTS.find((i) => i.id === interest)?.label ?? '';
    if (variant === 'quote') {
      source = 'Build With Us: quote request';
      topic = 'Build';
      message = [
        `Project type: ${val('projectType')}`,
        val('budget') && `Estimated budget: ${val('budget')}`,
        val('timeline') && `Timeline: ${val('timeline')}`,
        val('location') && `Location: ${val('location')}`,
        val('message') && `Details: ${val('message')}`,
      ].filter(Boolean).join('\n');
    }
    if (variant === 'property') { source = `Property: ${propertyTitle}`; topic = 'Property enquiry'; }

    const payload = {
      name: name || 'Website visitor',
      phone: val('phone'),
      email: val('email'),
      interest: topic,
      source,
      message: message || '(no message)',
    };
    setWaText(`Hello Right Way, I'm ${payload.name}.\n${variant === 'property' ? `About: ${propertyTitle}\n` : topic ? `Interested in: ${topic}\n` : ''}${payload.message}\nPhone: ${payload.phone}`);

    if (!firebaseReady) { setStatus('fallback'); return; }
    setStatus('sending');
    try {
      // Firebase is loaded only when someone actually sends a message, keeping the page light
      const [{ addDoc, collection, serverTimestamp }, { db }] = await Promise.all([import('firebase/firestore'), import('@/lib/firebase')]);
      await addDoc(collection(db, 'messages'), { ...payload, read: false, createdAt: serverTimestamp() });
      form.reset();
      setStatus('sent');
    } catch (err) {
      console.error(err);
      setStatus('fallback');
    }
  }

  const wa = `https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(waText)}`;
  const card = dark ? 'bg-pine-800 text-white' : 'bg-white text-ink shadow-2xl shadow-pine-900/10 border border-pine-900/8';

  if (status === 'sent' || status === 'fallback')
    return (
      <div className={`flex flex-col items-center justify-center gap-4 rounded-[24px] p-10 text-center sm:p-14 ${card}`}>
        {status === 'sent' ? (
          <>
            <CheckCircle2 className="size-14 text-gold-dark" />
            <p className="font-display text-3xl">Thank you!</p>
            <p className={dark ? 'text-white/70' : 'text-ink/65'}>We&apos;ve received your message and will contact you shortly.</p>
            <button onClick={() => setStatus('idle')} className="mt-2 text-sm font-bold text-gold-dark hover:underline">Send another message</button>
          </>
        ) : (
          <>
            <WhatsAppIcon className="size-12 text-[#25D366]" />
            <p className="font-display text-3xl">Almost there</p>
            <p className={`max-w-sm ${dark ? 'text-white/70' : 'text-ink/65'}`}>Tap below to send your enquiry to our team on WhatsApp. Your details are already filled in.</p>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-gold mt-2">Send on WhatsApp <ArrowRight className="size-4" /></a>
            <button onClick={() => setStatus('idle')} className="text-sm font-semibold text-ink/50 hover:underline">Back to the form</button>
          </>
        )}
      </div>
    );

  return (
    <form onSubmit={onSubmit} className={`relative grid gap-4 overflow-hidden rounded-[24px] p-6 sm:grid-cols-2 sm:p-9 ${card}`}>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 opacity-0" />

      {variant === 'contact' && (
        <fieldset className="sm:col-span-2">
          <legend className="font-display text-2xl text-pine-900">How can we help?</legend>
          <p className="mt-1 text-sm text-ink/60">Select your primary area of interest so we can route you to the right expert.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {INTERESTS.map((i) => (
              <button key={i.id} type="button" aria-pressed={interest === i.id} onClick={() => setInterest(i.id)} className={`rounded-full border px-5 py-2.5 text-sm font-bold transition ${interest === i.id ? 'border-pine-800 bg-pine-800 text-white' : 'border-pine-900/15 text-pine-800 hover:border-pine-800'}`}>
                {i.label}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      {variant === 'contact' ? (
        <>
          <label><span className="field-label">First name</span><input name="firstName" maxLength={80} autoComplete="given-name" className="field" /></label>
          <label><span className="field-label">Last name</span><input name="lastName" maxLength={80} autoComplete="family-name" className="field" /></label>
          <label><span className="field-label">Email</span><input name="email" type="email" maxLength={150} autoComplete="email" className="field" /></label>
        </>
      ) : (
        <label className={variant === 'property' ? 'sm:col-span-2' : ''}><span className="field-label">Your name</span><input name="name" required maxLength={150} autoComplete="name" className="field" /></label>
      )}
      <label><span className="field-label">Phone No *</span><input name="phone" type="tel" required maxLength={30} autoComplete="tel" placeholder="03xx xxxxxxx" className="field" /></label>

      {variant === 'quote' && (
        <>
          <label>
            <span className="field-label">Project type *</span>
            <select name="projectType" required defaultValue="" className="field">
              <option value="" disabled>Select a project type</option>
              {['Residential Villa', 'Commercial Space', 'Renovation', 'Other'].map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
          <label><span className="field-label">Estimated budget</span><input name="budget" maxLength={80} placeholder="e.g. Rs 3 Crore" className="field" /></label>
          <label>
            <span className="field-label">Timeline</span>
            <select name="timeline" defaultValue="" className="field">
              <option value="">Select a timeline</option>
              {['Immediately', 'Within 3 Months', 'Within 6 Months', 'Within 12 Months', 'Other'].map((o) => <option key={o}>{o}</option>)}
            </select>
          </label>
          <label className="sm:col-span-2"><span className="field-label">Location</span><input name="location" maxLength={150} placeholder="Where is your plot?" className="field" /></label>
        </>
      )}

      <label className="sm:col-span-2">
        <span className="field-label">{variant === 'quote' ? 'Additional details' : 'Message'}</span>
        <textarea
          name="message"
          rows={variant === 'property' ? 4 : 5}
          maxLength={3500}
          required={variant === 'contact'}
          defaultValue={variant === 'property' ? `I'm interested in "${propertyTitle}". Please share more details.` : ''}
          placeholder={variant === 'quote' ? 'Plot size, number of floors, style you like...' : 'Tell us what you are looking for'}
          className="field resize-y"
        />
      </label>

      <button disabled={status === 'sending'} className="btn-gold disabled:opacity-60 sm:col-span-2">
        {status === 'sending' ? 'Sending…' : variant === 'quote' ? 'Submit Request' : variant === 'property' ? 'Send Enquiry' : 'Submit'}
        <ArrowRight className="size-4" />
      </button>
    </form>
  );
}
