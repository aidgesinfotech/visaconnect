import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDemo } from '../context/DemoContext';
import { FileText, LayoutDashboard } from 'lucide-react';
import PortalWorkspace from './PortalWorkspace';
import PanelLoader from './PanelLoader';
import PortalBarChart from './PortalBarChart';
import { visaReviewFeeInr, visaReviewStages, visaReviewTypes } from '../../shared/visaReview';

const field = 'mt-1 w-full rounded-[15px] border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900';
const primary = 'btn-brand-blue inline-flex min-h-11 items-center justify-center rounded-[15px] px-4 text-sm font-semibold disabled:opacity-50';
const formatFee = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

async function encodeAttachment(file) {
  if (!file?.size) return undefined;
  if (file.size > 3 * 1024 * 1024) throw new Error('Choose a file up to 3 MB.');
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('Could not read the attachment.'));
    reader.readAsDataURL(file);
  });
}

export function VisaVerificationForm({ agent }) {
  const { activeCustomer, countries, checkout, showToast } = useDemo();
  const navigate = useNavigate();
  const { hash, pathname } = useLocation();
  const formCard = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const amount = visaReviewFeeInr;

  useEffect(() => {
    if (hash !== '#visa-verification') return;
    const frame = requestAnimationFrame(() => formCard.current?.scrollIntoView());
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  async function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    const file = values.get('document');
    setError('');
    setBusy(true);
    try {
      const document = await encodeAttachment(file);
      const result = await checkout('verification', {
        agentId: agent.id, countryId: values.get('country'), visaType: values.get('visaType'),
        stage: values.get('stage'), reference: values.get('reference'), details: values.get('details'),
        expectedAmount: amount, document,
      });
      if (result.demo) {
        showToast('Demo payment completed. Application submitted locally.');
        navigate('/customer/visa-verifications', { state: { submittedId: result.id } });
        return;
      }
      navigate('/customer/visa-verifications', { state: { submittedId: result.id } });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={formCard} id="visa-verification" className="storsee-card scroll-mt-24 rounded-[15px] p-5 sm:p-6">
      <h2 className="text-xl font-semibold text-[#142a49]">Submit a visa application for review</h2>
      <p className="mt-2 text-sm text-slate-600">Send your application details and track the report in your customer dashboard after payment.</p>
      <p className="mt-3 text-lg font-semibold text-[#0847BA]">{formatFee(amount)} per application</p>
      {activeCustomer ? (
        <form onSubmit={submit} className="mt-4 space-y-3">
          <label className="block text-sm font-medium">Destination
            <select name="country" className={field} required defaultValue="">
              <option value="" disabled>Select a country</option>
              {countries.map((country) => <option key={country.id} value={country.id}>{country.name}</option>)}
            </select>
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm font-medium">Visa type
              <select name="visaType" required defaultValue="" className={field}>
                <option value="" disabled>Select a visa type</option>
                {visaReviewTypes.map((type) => <option key={type}>{type}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium">Application stage
              <select name="stage" required defaultValue="" className={field}>
                <option value="" disabled>Select a stage</option>
                {visaReviewStages.map((stage) => <option key={stage}>{stage}</option>)}
              </select>
            </label>
          </div>
          <label className="block text-sm font-medium">Application reference (optional)
            <input name="reference" maxLength={80} className={field} placeholder="Application or case reference" />
          </label>
          <label className="block text-sm font-medium">Application details
            <textarea name="details" rows={4} required maxLength={4000} className={field} placeholder="What should the verifier check? Mention any missing documents or specific questions." />
          </label>
          <label className="block text-sm font-medium">Supporting PDF (optional, up to 3 MB)
            <input name="document" type="file" accept="application/pdf,.pdf" className={field} />
          </label>
          <p className="text-xs text-slate-600">Share only documents needed for this review. Leave out passwords and payment card details.</p>
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <button type="submit" className={`${primary} w-full`} disabled={busy || !amount}>
            {busy ? 'Submitting…' : amount ? `Pay ${formatFee(amount)} and submit` : 'Fee unavailable'}
          </button>
        </form>
      ) : (
        <Link to="/customer" state={{ returnToVerification: pathname }} className={`${primary} mt-4 w-full`}>Sign in to submit</Link>
      )}
    </div>
  );
}

function VerifierReply({ application, onReply }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const values = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      await onReply(application.id, { reply: values.get('reply'), report: await encodeAttachment(values.get('report')) });
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-4 space-y-2">
      <label className="block text-sm font-medium">Review findings
        <textarea name="reply" required maxLength={4000} rows={3} className={field} defaultValue={application.reply || ''} />
      </label>
      <label className="block text-sm font-medium">Report or screenshot (PDF, JPG or PNG up to 3 MB)
        <input name="report" type="file" required accept=".pdf,.jpg,.jpeg,.png" className={field} />
      </label>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button className={primary} type="submit" disabled={busy}>{busy ? 'Saving…' : 'Complete verification'}</button>
    </form>
  );
}

const verifierNavigation = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: LayoutDashboard, href: '/agent', section: 'Workspace' },
  { id: 'verification-applications', label: 'Paid Applications', shortLabel: 'Reviews', icon: FileText, href: '/agent/visa-verifications', section: 'Workspace' },
];

const customerNavigation = [
  { id: 'overview', label: 'My visa', shortLabel: 'My visa', icon: LayoutDashboard, href: '/customer', section: 'Workspace' },
  { id: 'verification-applications', label: 'My verifications', shortLabel: 'Reviews', icon: FileText, href: '/customer/visa-verifications', section: 'Workspace' },
];

export function VisaVerificationInbox({ role }) {
  const { activeAgent, logoutAgent, activeCustomer, logoutCustomer, loading } = useDemo();
  const isAgent = role === 'agent';
  if (loading && !(isAgent ? activeAgent : activeCustomer)) return <PanelLoader label="Loading verification workspace" />;
  if (isAgent && activeAgent && activeAgent.agentType !== 'visa_verifier') return <Link to="/agent" className="m-5 inline-block text-sm font-semibold text-[#0847BA]">Back to agent dashboard</Link>;
  if (isAgent ? activeAgent : activeCustomer) {
    return (
      <PortalWorkspace title={isAgent ? 'Agent Workspace' : 'Customer Workspace'} items={isAgent ? verifierNavigation : customerNavigation}
        active="verification-applications" onLogout={isAgent ? logoutAgent : logoutCustomer} showSectionTitle={false}>
        <VerificationInboxContent role={role} />
      </PortalWorkspace>
    );
  }
  return <VerificationInboxContent role={role} />;
}

function VerificationInboxContent({ role }) {
  const { activeCustomer, activeAgent, visaVerificationRequest, loading } = useDemo();
  const user = role === 'agent' ? activeAgent : activeCustomer;
  const { state } = useLocation();
  const [result, setResult] = useState(null);
  const applications = result?.owner === user?.id && result?.role === role ? result.applications : null;
  const [error, setError] = useState('');
  const [refresh, setRefresh] = useState(0);
  const [status, setStatus] = useState('all');
  const visibleApplications = applications?.filter(({ reviewedAt }) =>
    status === 'all' || Boolean(reviewedAt) === (status === 'completed'),
  );

  useEffect(() => {
    if (!user?.id) return;
    let current = true;
    visaVerificationRequest(role).then(
      (data) => { if (current) { setResult({ owner: user.id, role, applications: data.applications }); setError(''); } },
      (failure) => { if (current) setError(failure.message); },
    );
    return () => { current = false; };
  }, [role, user?.id, refresh, visaVerificationRequest]);

  async function downloadFile(id, kind) {
    try {
      const file = await visaVerificationRequest(role, `/${id}/${kind}`, { download: true });
      const url = URL.createObjectURL(file);
      const link = document.createElement('a');
      const extension = { 'image/png': 'png', 'image/jpeg': 'jpg', 'application/pdf': 'pdf' }[file.type] || 'bin';
      link.href = url;
      link.download = `visa-${kind === 'report' ? 'review-report' : 'application'}.${extension}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (failure) {
      setError(failure.message);
    }
  }

  async function reply(id, body) {
    const { application } = await visaVerificationRequest('agent', `/${id}/reply`, { method: 'PUT', body });
    setResult((current) => current?.owner === user.id && current.role === role ? {
      ...current,
      applications: current.applications.map((item) => item.id === id ? application : item),
    } : current);
  }

  const home = role === 'agent' ? '/agent' : '/customer';

  return (
    <section className={user ? 'w-full' : 'mx-auto min-h-[55vh] w-full max-w-[1080px] px-[15px] py-8 md:px-[30px]'}>
      {!user && <Link to={home} className="text-sm font-semibold text-[#0847BA]">← {role === 'agent' ? 'Agent' : 'Customer'} dashboard</Link>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-[#142a49] sm:text-3xl">{role === 'agent' ? 'Paid verification applications' : 'My visa verification applications'}</h1>
        {user && <button type="button" onClick={() => setRefresh((value) => value + 1)} className="text-sm font-semibold text-[#0847BA]">Refresh</button>}
      </div>
      {!user && !loading && <p className="mt-5 text-sm text-slate-600">Sign in from your dashboard to view applications.</p>}
      {error && <p role="alert" className="mt-5 text-sm text-red-700">{error}</p>}
      {role === 'customer' && applications?.some((application) => application.id === state?.submittedId) && (
        <p role="status" className="mt-4 rounded-[15px] bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">Payment confirmed. Your application has been sent for review.</p>
      )}
      {user && !applications && !error && <PanelLoader fullScreen={false} label="Loading applications" />}
      {user && applications?.length === 0 && <p className="mt-5 text-sm text-slate-600">No applications yet. {role === 'customer' && <Link to="/visa-verifiers" className="font-semibold text-[#0847BA]">Browse visa verifiers</Link>}</p>}
      {role === 'agent' && applications?.length > 0 && (
        <div className="mt-4">
          <PortalBarChart title="Application status" rows={[
            { label: 'Awaiting review', value: applications.filter(({ reviewedAt }) => !reviewedAt).length, total: applications.length },
            { label: 'Completed', value: applications.filter(({ reviewedAt }) => Boolean(reviewedAt)).length, total: applications.length },
          ]} />
        </div>
      )}
      {user && applications?.length > 0 && (
        <div role="group" aria-label="Filter visa reviews" className="mt-4 flex flex-wrap gap-2">
          {[['all', 'All requests'], ['pending', 'Awaiting review'], ['completed', 'Completed']].map(([id, title]) => (
            <button key={id} type="button" aria-pressed={status === id} onClick={() => setStatus(id)}
              className="min-h-10 cursor-pointer rounded-xl border border-[#dce7f6] bg-white px-3 text-sm font-semibold text-[#315078] aria-pressed:border-[#0847BA] aria-pressed:bg-[#0847BA] aria-pressed:text-white">
              {title}
            </button>
          ))}
        </div>
      )}
      {applications?.length > 0 && !visibleApplications?.length && (
        <p className="mt-4 text-sm text-slate-600">No requests match this status.</p>
      )}
      {user && visibleApplications?.map((application) => (
        <article key={application.id} className="storsee-card mt-4 rounded-[15px] p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#142a49]">{application.countryName} · {role === 'agent' ? application.customerName : application.agency || application.agentName}</h2>
            <span className="rounded-[15px] bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-900">{application.reviewedAt ? 'Completed' : 'Awaiting review'}</span>
          </div>
          <p className="mt-1 text-xs text-slate-600">{formatFee(application.amountPaid)} paid · {new Date(application.createdAt).toLocaleDateString('en-IN')}</p>
          {application.visaType && <dl className="mt-3 grid gap-2 rounded-xl bg-[#f5f8fe] p-3 text-sm sm:grid-cols-3">
            <div><dt className="text-xs text-slate-600">Visa type</dt><dd className="font-semibold text-[#142a49]">{application.visaType}</dd></div>
            <div><dt className="text-xs text-slate-600">Application stage</dt><dd className="font-semibold text-[#142a49]">{application.stage}</dd></div>
            {application.reference && <div><dt className="text-xs text-slate-600">Case reference</dt><dd className="break-words font-semibold text-[#142a49]">{application.reference}</dd></div>}
          </dl>}
          <p className="mt-3 whitespace-pre-wrap break-words text-sm text-slate-700">{application.details}</p>
          {Boolean(application.hasDocument) && <button type="button" className="mt-3 text-sm font-semibold text-[#0847BA]" onClick={() => downloadFile(application.id, 'document')}>Download application PDF</button>}
          {role === 'agent' && !application.reviewedAt && <VerifierReply application={application} onReply={reply} />}
          {application.reviewedAt && (
            <div className="mt-4 rounded-[15px] bg-blue-50 p-4">
              <h3 className="text-sm font-semibold text-[#142a49]">Verifier’s reply</h3>
              <p className="mt-2 whitespace-pre-wrap break-words text-sm text-slate-700">{application.reply}</p>
              {application.hasReport && <button type="button" className={`${primary} mt-3 cursor-pointer`} onClick={() => downloadFile(application.id, 'report')}>Download review report</button>}
            </div>
          )}
        </article>
      ))}
    </section>
  );
}
