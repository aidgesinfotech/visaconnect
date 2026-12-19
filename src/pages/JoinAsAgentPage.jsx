import { useState } from 'react';
import { ArrowLeft, ArrowRight, Briefcase, CheckCircle2, FileUp, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDemo } from '../context/DemoContext';
import PhoneInput from '../components/PhoneInput';
import { isValidPhone } from '../utils/phone';

const categories = {
  visa: 'Visa Consultant',
  student_loan: 'Student Loan Specialist',
  passport: 'Passport Assistance',
  flight_ticket: 'Flight Ticket Specialist',
  visa_verifier: 'Visa Verifier',
  legal_advisor: 'Legal Advisor',
};

const field = 'mt-1.5 min-h-11 w-full rounded-xl border border-[#d6e4f8] bg-white px-3 text-base text-[#142a49] focus:border-[#0847BA] focus:outline-none sm:text-sm';
const panel = 'rounded-2xl border border-[#dae7f8] bg-white p-4 shadow-sm sm:p-6';
const primary = 'btn-brand-blue inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold disabled:opacity-60';

function DocumentField({ name, label, help, required }) {
  return (
    <label className="block rounded-xl border border-[#dce8f9] bg-[#f8fbff] p-3 text-sm font-semibold text-[#142a49]">
      <span className="flex items-center gap-2"><FileUp aria-hidden="true" className="size-4 text-[#0847BA]" />{label}{required ? ' *' : ' (optional)'}</span>
      <span className="mt-1 block text-xs leading-relaxed font-normal text-[#52647b]">{help}</span>
      <input name={name} type="file" accept=".pdf,.jpg,.jpeg,.png" required={required} className="mt-3 block w-full min-w-0 text-xs font-medium text-[#52647b] file:mr-2 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#e7f1ff] file:px-3 file:py-2 file:font-semibold file:text-[#0847BA]" />
    </label>
  );
}

export default function JoinAsAgentPage() {
  const { countries } = useDemo();
  const [category, setCategory] = useState('visa');
  const [gstin, setGstin] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState('');
  const authorizationRequired = category === 'visa' || category === 'legal_advisor';

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError('');
    if (!isValidPhone(contactPhone)) {
      setError('Enter a valid 10-digit Indian mobile number.');
      return;
    }
    const body = new FormData(event.currentTarget);
    body.set('whatsapp', contactPhone);
    for (const name of ['businessProof', 'authorizationProof', 'gstProof']) {
      const file = body.get(name);
      if (!file?.size) body.delete(name);
      else if (file.size > 3 * 1024 * 1024) {
        setError('Each document must be 3 MB or smaller.');
        return;
      }
    }
    setBusy(true);
    try {
      const response = await fetch('/api/agent-requests', { method: 'POST', body });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Could not submit the application. Please try again.');
      setSubmitted(data.id);
      window.scrollTo(0, 0);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-[65vh] bg-[#f6f9ff] pb-24 sm:pb-16">
      <section className="relative overflow-hidden border-b border-[#dce8f8] bg-linear-to-b from-[#0b2f6b] via-[#0847BA] to-[#eaf2ff] px-4 pt-24 pb-8 sm:px-8 sm:pt-28 sm:pb-10">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(254,146,3,.26),transparent_42%)]" />
        <div className="relative mx-auto max-w-6xl">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5">
            <Link to="/" className="inline-flex items-center gap-1.5 rounded-2xl border border-white/70 bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#142a49] shadow-[0_12px_32px_-16px_rgba(8,40,96,.45)] backdrop-blur-2xl transition hover:bg-white">
              <ArrowLeft aria-hidden="true" className="size-3.5 text-[#0847BA]" /> Back to Home
            </Link>
            <span className="rounded-2xl border border-white/70 bg-white/80 px-3.5 py-2 text-xs font-medium text-[#52647b] shadow-[0_12px_32px_-16px_rgba(8,40,96,.45)] backdrop-blur-2xl">Agent applications</span>
          </div>
          <span className="grid size-12 place-items-center rounded-[15px] bg-white/15 text-white backdrop-blur-md"><Briefcase aria-hidden="true" className="size-5" /></span>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">Join as an agent</h1>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-blue-100">Apply to offer your services on VISAIGO. We review your business details and supporting documents before opening your agent account.</p>
        </div>
      </section>
      <div className="mx-auto grid max-w-6xl items-start gap-6 px-4 pt-8 sm:px-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,5fr)] lg:gap-10">
        <header className="lg:sticky lg:top-28">
          <div className="flex items-start gap-2.5 rounded-xl border border-[#dae7f8] bg-white p-3 text-sm text-[#344e70]">
            <ShieldCheck aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#0847BA]" />
            <div><p className="font-semibold">Free to apply</p><p className="mt-0.5">Your uploads are available to the review team. Share only the pages relevant to your application.</p></div>
          </div>
          <Link to="/agent" className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-[#0847BA]">Already approved? Sign in <ArrowRight aria-hidden="true" className="size-4" /></Link>
        </header>
        {submitted ? (
          <section role="status" className={panel}>
            <CheckCircle2 aria-hidden="true" className="size-8 text-emerald-700" />
            <h2 className="mt-3 text-xl font-semibold text-[#142a49]">Application submitted</h2>
            <p className="mt-2 text-sm text-[#52647b]">Keep your reference number. Once approved, sign in with the email and password you entered.</p>
            <p className="mt-3 break-all rounded-xl bg-[#edf4ff] p-3 font-mono text-sm text-[#0847BA]">{submitted}</p>
          </section>
        ) : (
          <form onSubmit={submit} className="min-w-0 space-y-4">
            <section className={panel} aria-labelledby="contact-title">
              <h2 id="contact-title" className="text-lg font-semibold text-[#142a49]">Contact and business details</h2>
              <div className="mt-4 grid gap-4 text-sm font-medium text-[#344e70] sm:grid-cols-2">
                <label>Full name *<input name="name" required maxLength={120} autoComplete="name" className={field} /></label>
                <label>Business or practice name *<input name="agency" required maxLength={160} autoComplete="organization" className={field} /></label>
                <label>Work email *<input name="email" type="email" required maxLength={160} autoComplete="email" className={field} /></label>
                <div>
                  <span className="text-sm font-medium text-[#344e70]">Contact number *</span>
                  <PhoneInput
                    name="whatsapp"
                    required
                    variant="field"
                    value={contactPhone}
                    onChange={setContactPhone}
                    placeholder="98111 22334"
                    aria-label="Contact number"
                  />
                </div>
                <label>Specialist category *
                  <select name="agentType" value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
                    {Object.entries(categories).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
                  </select>
                </label>
                {category === 'visa' && <label>Consulting destination *<select name="country" required defaultValue="" className={field}>
                  <option value="">Choose one country</option>{countries.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select></label>}
              </div>
            </section>
            <section className={panel} aria-labelledby="documents-title">
              <h2 id="documents-title" className="text-lg font-semibold text-[#142a49]">Business and authorization documents</h2>
              <p className="mt-1 text-sm text-[#52647b]">PDF, JPG or PNG. Up to 3 MB per file.</p>
              <div className="mt-4 grid gap-4 text-sm font-medium text-[#344e70] sm:grid-cols-2">
                <label>Issuing authority{authorizationRequired ? ' *' : ' (optional)'}<input name="authority" required={authorizationRequired} maxLength={120} className={field} placeholder="Regulator, bar association, or authorizing firm" /></label>
                <label>Licence or authorization reference{authorizationRequired ? ' *' : ' (optional)'}<input name="license" required={authorizationRequired} maxLength={80} className={field} /></label>
                <DocumentField name="businessProof" label="Business or practice proof" required help="Business registration, trade licence, or proof from the practice you represent." />
                <DocumentField name="authorizationProof" label="Professional authorization" required={authorizationRequired} help="An official licence, registration certificate, or partner authorization relevant to your services." />
                <label>GSTIN (if registered)<input name="gstin" value={gstin} onChange={(event) => setGstin(event.target.value.toUpperCase())} maxLength={15} pattern="[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]" className={field} /></label>
                {gstin.trim() && <DocumentField name="gstProof" label="GST registration certificate" required help="Upload the certificate matching the GSTIN you entered." />}
                <label className="sm:col-span-2">Additional context (optional)<textarea name="notes" maxLength={1500} rows={3} className={`${field} resize-y py-2`} placeholder="Describe your services or explain the authorization you attached." /></label>
              </div>
            </section>
            <section className={panel} aria-labelledby="access-title">
              <h2 id="access-title" className="text-lg font-semibold text-[#142a49]">Account access</h2>
              <p className="mt-1 text-sm text-[#52647b]">Use this password to sign in after your application is approved.</p>
              <label className="mt-4 block text-sm font-medium text-[#344e70]">Password *<input name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" className={field} /></label>
              <label className="mt-4 flex items-start gap-2 text-sm text-[#344e70]">
                <input name="consent" value="yes" type="checkbox" required className="mt-1 size-4 shrink-0 accent-[#0847BA]" />
                <span>I confirm these details are accurate and authorize VISAIGO to review the documents I submit. <Link to="/privacy" className="font-semibold text-[#0847BA]">Privacy policy</Link></span>
              </label>
              {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
              <button type="submit" disabled={busy} className={`${primary} mt-5 w-full cursor-pointer sm:w-auto`}>{busy ? 'Submitting…' : 'Submit free application'}<ArrowRight aria-hidden="true" className="size-4" /></button>
            </section>
          </form>
        )}
      </div>
    </div>
  );
}
