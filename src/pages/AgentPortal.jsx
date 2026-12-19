import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Briefcase,
  CreditCard,
  LockKeyhole,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Globe2,
  Landmark,
  Lock,
  Mail,
  MessageCircle,
  Plane,
  ShieldCheck,
  UploadCloud,
  Users,
  Video,
} from 'lucide-react';
import { useDemo } from '../context/DemoContext';
import PortalSplitAuth from '../components/PortalSplitAuth';
import { membershipDate, membershipDaysLeft } from '../utils/membership';
import AgentShowcase from '../components/AgentShowcase';
import PortalWorkspace from '../components/PortalWorkspace';
import PanelLoader from '../components/PanelLoader';
import PortalBarChart from '../components/PortalBarChart';
import { PortalIntro, PortalMetrics } from '../components/PortalOverview';
import ChatShell from '../components/chat/ChatShell';
import AgentCustomers from '../components/AgentCustomers';
import AgentPushGate from '../components/chat/AgentPushGate';
import { notificationsSupported } from '../utils/chatSocket';
import { CHAT_POLL_ACTIVE_MS } from '../utils/chatPoll';

const AGENT_CATEGORY_META = {
  visa_verifier: {
    id: 'visa_verifier', label: 'Visa Verifier', badge: 'Paid Review Applications', icon: ShieldCheck,
    note: 'Review applications assigned to your profile and send replies from your dashboard.',
  },
  legal_advisor: {
    id: 'legal_advisor', label: 'Legal Advisor', badge: 'Free Customer Chats', icon: Landmark,
    note: 'Connect with customers seeking immigration-related legal guidance.',
  },
  visa: {
    id: 'visa',
    label: 'Visa Consultant',
    badge: 'Country-pass chats',
    icon: Globe2,
    note: 'Customers use a destination pass to chat with visa consultants in-app.',
  },
  student_loan: {
    id: 'student_loan',
    label: 'Student Loan Agent',
    badge: 'Shown FREE on Home Page',
    icon: Landmark,
    note: 'Displayed FREE on Home Page to students seeking education financing.',
  },
  passport: {
    id: 'passport',
    label: 'Passport Agent',
    badge: 'Shown FREE on Home Page',
    icon: ShieldCheck,
    note: 'Displayed FREE on Home Page for fresh, Tatkal, renewal & PCC assistance.',
  },
  flight_ticket: {
    id: 'flight_ticket',
    label: 'Flight Ticket Agent',
    badge: 'Shown FREE on Home Page',
    icon: Plane,
    note: 'Displayed FREE on Home Page for student fares, group & visa itineraries.',
  },
};

function AgentAccountSummary({ activeAgent, planObj }) {
  const cat = AGENT_CATEGORY_META[activeAgent.agentType] || AGENT_CATEGORY_META.visa;
  return (
    <div className="mb-3 flex flex-col justify-between gap-2.5 rounded-xl border border-[#e3ebf7] bg-white p-3 shadow-sm sm:mb-4 sm:flex-row sm:items-center sm:px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <img
          src={activeAgent.avatar || '/images/agent-1.jpg'}
          alt={activeAgent.name}
          className="size-10 shrink-0 rounded-lg object-cover ring-1 ring-[#dce7f6]"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h2 className="truncate text-sm font-semibold text-[#142a49]">{activeAgent.name}</h2>
            <span className="rounded-md bg-[#eaf1ff] px-2 py-0.5 text-[10px] font-semibold text-[#0847BA]">{cat.label}</span>
            {activeAgent.subscriptionStatus === 'active' && (
              <span className="rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                ₹{Number(activeAgent.subscriptionFeeInr || planObj?.monthlyFeeInr || 5000).toLocaleString('en-IN')} · Active
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-[11px] text-[#52647b]">
            {activeAgent.agency} · License <span className="font-mono text-[#142a49]">{activeAgent.licenseNumber || 'Not provided'}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AgentPortal() {
  const {
    activeAgent,
    loading,
    agentPlans,
    countries,
    uploadFileToServer,
    loginAgentWithCredentials,
    logoutAgent,
    refreshAgentActivity,
    updateAgentBranding,
    saveAgentShowcaseVideo,
    deleteAgentShowcaseVideo,
    saveAgentPost,
    deleteAgentPost,
    activateAgentSubscription,
    showToast,
  } = useDemo();

  const [searchParams, setSearchParams] = useSearchParams();
  const chatThreadFromUrl = searchParams.get('thread');

  // Auth form state
  const [membershipTerm, setMembershipTerm] = useState('monthly');
  const [payingMembership, setPayingMembership] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showAgentPassword, setShowAgentPassword] = useState(false);
  const [pushReady, setPushReady] = useState(!notificationsSupported());
  const [pushChecking, setPushChecking] = useState(notificationsSupported());

  const [now] = useState(() => Date.now());

  // Active Workspace tabs
  const [workspaceTab, setWorkspaceTab] = useState(() => (searchParams.get('tab') === 'messages' ? 'messages' : 'overview'));

  const markPushReady = useCallback(() => {
    setPushReady(true);
    setPushChecking(false);
  }, []);

  useEffect(() => {
    if (searchParams.get('tab') === 'messages') setWorkspaceTab('messages');
  }, [searchParams]);

  useEffect(() => {
    if (workspaceTab === 'leads') setWorkspaceTab('messages');
  }, [workspaceTab]);

  useEffect(() => {
    if (!activeAgent || !notificationsSupported()) {
      setPushReady(true);
      setPushChecking(false);
      return undefined;
    }
    let cancelled = false;
    setPushChecking(true);
    const token = localStorage.getItem('visaigo_agent_token');
    fetch('/api/agent/push-status', {
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        setPushReady(Boolean(ok && data.subscribed));
      })
      .catch(() => {
        if (!cancelled) setPushReady(false);
      })
      .finally(() => {
        if (!cancelled) setPushChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeAgent?.id]);

  useEffect(() => {
    if (!activeAgent || !pushReady) return undefined;
    let cancelled = false;
    let since = Date.now();
    let lastUnread = 0;
    let timer;

    async function pollInbox() {
      try {
        const token = localStorage.getItem('visaigo_agent_token');
        if (!token) return;
        const res = await fetch(`/api/agent/chat/sync?since=${since}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || cancelled) return;
        const inboxUnread = Number(data.inboxUnread || 0);
        const threadBump = (data.threads || []).reduce((max, t) => Math.max(max, Number(t.lastMessageAt) || 0), 0);
        if (threadBump > since) since = threadBump;
        if (inboxUnread > lastUnread && workspaceTab !== 'messages') {
          showToast('New chat message from a customer.', 'info');
        }
        lastUnread = inboxUnread;
      } catch {
        /* ignore */
      } finally {
        if (!cancelled) timer = setTimeout(pollInbox, CHAT_POLL_ACTIVE_MS * 2);
      }
    }

    pollInbox();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeAgent?.id, pushReady, workspaceTab, showToast]);

  // Live Branding Edit state
  const [syncedAgentId, setSyncedAgentId] = useState(activeAgent?.id || null);
  const [editAgency, setEditAgency] = useState(activeAgent?.agency || '');
  const [editBrandLogo, setEditBrandLogo] = useState(activeAgent?.brandLogo || '');
  const [editTagline, setEditTagline] = useState(activeAgent?.brandTagline || '');
  const [editOfficeAddr, setEditOfficeAddr] = useState(activeAgent?.officeAddress || '');
  const [editWebsite, setEditWebsite] = useState(activeAgent?.websiteUrl || '');
  const [editServices, setEditServices] = useState((activeAgent?.servicesOffered || []).join(', '));
  const [editBio, setEditBio] = useState(activeAgent?.bio || '');
  const [savingBranding, setSavingBranding] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [brandingError, setBrandingError] = useState('');

  if ((activeAgent?.id || null) !== syncedAgentId) {
    setSyncedAgentId(activeAgent?.id || null);
    if (activeAgent) {
      setEditAgency(activeAgent.agency || '');
      setEditBrandLogo(activeAgent.brandLogo || '');
      setEditTagline(activeAgent.brandTagline || '');
      setEditOfficeAddr(activeAgent.officeAddress || '');
      setEditWebsite(activeAgent.websiteUrl || '');
      setEditServices((activeAgent.servicesOffered || []).join(', '));
      setEditBio(activeAgent.bio || '');
    }
  }

  const signedIn = Boolean(activeAgent);
  useEffect(() => {
    if (!signedIn) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) refreshAgentActivity().catch((error) => console.error('Agent refresh failed:', error.message));
    }, 45000);
    return () => window.clearInterval(timer);
  }, [signedIn, refreshAgentActivity]);

  const currentPlanObj =
    agentPlans.find((p) => p.agentType === (activeAgent?.agentType || 'visa'));

  if (loading && !activeAgent) return <PanelLoader label="Loading agent workspace" />;

  if (!activeAgent) {
    const handleAgentSignIn = async (e) => {
      e.preventDefault();
      try {
        await loginAgentWithCredentials(loginEmail, loginPassword);
      } catch {
        // toast shown
      }
    };

    return (
      <PortalSplitAuth
        eyebrow="VISA • STUDENT LOANS • PASSPORT • FLIGHT TICKETS"
        heroImage="/images/login-agent.jpg"
        heroAlt="VISAIGO Partner Portal"
        headline={
          <>
            Build your brand.
            <br />
            Showcase{' '}
            <span className="text-[#FE9203]">verified work.</span>
          </>
        }
        description="Manage your specialist profile, billing and in-app customer chats."
        formTitle="Welcome back"
        formSubtitle="Sign in to manage your profile, billing and messages."
      >
        <form onSubmit={handleAgentSignIn} className="space-y-4">
          <div>
            <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
              Work Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
              <input
                type="email"
                required
                placeholder="you@agency.com"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-3 pl-10 pr-4 text-sm text-[#0a0a0b] outline-none transition focus:border-[#0847BA] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-medium uppercase tracking-wider text-[#5d6270]">
              Password
            </label>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5d6270]" />
              <input
                type={showAgentPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full rounded-[15px] border border-[#e7e8ec] bg-[#f4f6fa] py-3 pl-10 pr-11 text-sm text-[#0a0a0b] outline-none transition focus:border-[#0847BA] focus:bg-white"
              />
              <button
                type="button"
                onClick={() => setShowAgentPassword(!showAgentPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5d6270] hover:text-[#0a0a0b] cursor-pointer"
              >
                {showAgentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-brand-blue w-full rounded-[15px] py-3 text-sm font-medium cursor-pointer">
            Sign in
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-[#52647b]">New to VISAIGO? <Link to="/join-as-agent" className="font-semibold text-[#0847BA]">Apply to join as an agent</Link></p>
      </PortalSplitAuth>
    );
  }

  const isVerifier = activeAgent.agentType === 'visa_verifier';
  const assignedCountry = countries.find(({ id }) => id === activeAgent.countries?.[0]);
  const membershipActive = activeAgent.subscriptionStatus === 'active';
  const daysLeft = membershipDaysLeft(activeAgent.subscriptionExpiresAt, now);
  const verification = activeAgent.verificationStats || { received: 0, completed: 0, liveFees: 0 };
  const terms = currentPlanObj?.terms || [];
  const selectedTerm = terms.find(({ id }) => id === membershipTerm) || terms[0];
  const payMembership = async () => {
    if (payingMembership || !selectedTerm) return;
    setPayingMembership(true);
    try {
      await activateAgentSubscription(selectedTerm.id);
    } finally {
      setPayingMembership(false);
    }
  };
  const chooseMembership = (
    <>
      <div role="group" aria-label="Membership term" className="mt-4 grid grid-cols-1 gap-2 min-[380px]:grid-cols-3">
        {terms.map(({ id, label, feeInr, durationDays }) => (
          <button key={id} type="button" aria-pressed={id === selectedTerm?.id} disabled={payingMembership} onClick={() => setMembershipTerm(id)}
            className="grid cursor-pointer gap-1 rounded-xl border border-[#dce7f6] bg-white p-2.5 text-left text-[#344e70] hover:bg-[#f5f9ff] aria-pressed:border-[#0847BA] aria-pressed:bg-[#edf4ff] disabled:cursor-default">
            <span className="text-xs font-semibold text-[#0847BA]">{label}</span>
            <span className="break-all text-sm font-semibold tabular-nums text-[#142a49]">₹{feeInr.toLocaleString('en-IN')}</span>
            <span className="text-[11px]">{durationDays} days</span>
          </button>
        ))}
      </div>
      {selectedTerm ? <p className="mt-3 text-sm text-[#52647b]">{selectedTerm.label} access for {selectedTerm.durationDays} days.</p>
        : <p className="mt-3 text-sm text-[#52647b]">Membership plans are currently unavailable.</p>}
    </>
  );
  const membership = (
    <div className="storsee-card max-w-2xl rounded-2xl p-5 sm:p-7">
      <h2 className="text-xl font-semibold text-[#142a49]">{isVerifier ? 'Visa verification fee' : 'Agent membership'}</h2>
      {isVerifier ? <>
        <p className="mt-2 text-sm text-[#52647b]">Customers pay this fee for each visa application they submit to you.</p>
        <p className="mt-5 text-3xl font-semibold text-[#0847BA]">₹{activeAgent.verificationFeeInr.toLocaleString('en-IN')} <span className="text-sm font-medium text-[#52647b]">/ review</span></p>
      </> : <>
        <p className="mt-2 text-sm text-[#52647b]">{daysLeft} days left. Access valid until {membershipDate(activeAgent.subscriptionExpiresAt)}.</p>
        {activeAgent.subscriptionPlan && <p className="mt-1 text-sm text-[#52647b]">Last paid plan: {activeAgent.subscriptionPlan} (₹{activeAgent.subscriptionFeeInr.toLocaleString('en-IN')}).</p>}
        {chooseMembership}
        <button type="button" disabled={payingMembership || !selectedTerm} onClick={payMembership} className="btn-brand-blue mt-4 min-h-11 rounded-xl px-4 text-sm font-semibold disabled:opacity-50">
          {payingMembership ? 'Opening checkout…' : 'Renew membership'}
        </button>
      </>}
    </div>
  );

  if (!isVerifier && !membershipActive) {
    const planName = currentPlanObj?.displayName || 'Agent';
    return (
      <PortalWorkspace title="Agent Workspace" items={[{ id: 'subscription', label: 'Activate membership', shortLabel: 'Billing', icon: CreditCard }]} active="subscription" onLogout={logoutAgent}>
        <section className="grid overflow-hidden rounded-2xl border border-[#dce7f6] bg-white shadow-sm xl:grid-cols-[1.45fr_1fr]">
          <div className="bg-linear-to-br from-[#102e65] to-[#0749b8] p-5 text-white sm:p-8 lg:p-10">
            <span className="inline-flex items-center gap-2 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold"><LockKeyhole aria-hidden="true" className="size-4" /> Membership inactive</span>
            <h1 className="mt-4 max-w-xl text-3xl leading-tight font-semibold tracking-tight sm:text-4xl">Activate your agent workspace</h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-blue-100 sm:text-base">Complete your membership payment to make your profile visible to customers and unlock your workspace.</p>
            <ul className="mt-6 grid gap-3 text-sm font-medium sm:grid-cols-2">
              <li className="flex items-center gap-2"><MessageCircle aria-hidden="true" className="size-4 text-blue-200" /> In-app customer chats</li>
              <li className="flex items-center gap-2"><Users aria-hidden="true" className="size-4 text-blue-200" /> Verified traveler reach</li>
              <li className="flex items-center gap-2"><Briefcase aria-hidden="true" className="size-4 text-blue-200" /> Profile and branding</li>
              <li className="flex items-center gap-2"><FileText aria-hidden="true" className="size-4 text-blue-200" /> Work posts and videos</li>
            </ul>
          </div>
          <div className="flex flex-col justify-center p-5 sm:p-8">
            <p className="text-sm font-semibold text-[#0847BA]">{planName} membership</p>
            {chooseMembership}
            <button type="button" disabled={payingMembership || !selectedTerm} onClick={payMembership}
              className="btn-brand-blue mt-5 inline-flex min-h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-base font-semibold disabled:opacity-60">
              <CreditCard aria-hidden="true" className="size-5" />{payingMembership ? 'Opening checkout…' : 'Pay and activate workspace'}
            </button>
            <p className="mt-3 text-xs text-[#52647b]">Access unlocks when Razorpay confirms the payment.</p>
          </div>
        </section>
      </PortalWorkspace>
    );
  }

  if (pushChecking) {
    return <PanelLoader label="Checking notification status" />;
  }

  if (!pushReady) {
    return (
      <AgentPushGate
        token={localStorage.getItem('visaigo_agent_token')}
        onEnabled={markPushReady}
        onNotify={showToast}
      />
    );
  }

  // --- STAGE 5: ACTIVE WORKSPACE (MESSAGES, CONTENT, BRANDING, SUBSCRIPTION) ---
  const catMeta = AGENT_CATEGORY_META[activeAgent.agentType] || AGENT_CATEGORY_META.visa;
  const postsCount = activeAgent.posts?.length || 0;
  const videosCount = activeAgent.workShowcaseVideos?.length || 0;

  const handleLogoUpload = async (event) => {
    const input = event.currentTarget;
    const [file] = input.files;
    if (!file) return;
    setBrandingError('');
    setUploadingLogo(true);
    try {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
        throw new Error('Choose a JPG, PNG or WebP logo up to 5 MB.');
      }
      const uploaded = await uploadFileToServer(file, 'branding');
      setEditBrandLogo(uploaded.url);
      showToast('Logo ready. Save your changes to publish it.');
    } catch (error) {
      setBrandingError(error.message);
    } finally {
      input.value = '';
      setUploadingLogo(false);
    }
  };

  const saveBranding = async (event) => {
    event.preventDefault();
    if (savingBranding || uploadingLogo) return;
    setBrandingError('');
    setSavingBranding(true);
    try {
      await updateAgentBranding({
        agency: editAgency.trim(),
        brandLogo: editBrandLogo,
        brandTagline: editTagline.trim(),
        officeAddress: editOfficeAddr.trim(),
        websiteUrl: editWebsite.trim(),
        servicesOffered: editServices.split(',').map((service) => service.trim()).filter(Boolean),
        bio: editBio.trim(),
      });
    } catch (error) {
      setBrandingError(error.message);
    } finally {
      setSavingBranding(false);
    }
  };
  const brandingField = 'mt-1.5 min-h-11 w-full rounded-xl border border-[#d8e5f7] bg-[#f8fbff] px-3.5 py-2.5 text-base font-normal text-[#142a49] placeholder:text-[#71839d] focus:border-[#0847BA] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#e0ecff] sm:text-sm';

  const agentTabs = [
    { id: 'overview', label: 'Overview', icon: Globe2, section: 'Workspace' },
    ...(!isVerifier ? [{ id: 'messages', label: 'Messages', shortLabel: 'Chats', icon: MessageCircle, section: 'Workspace' }] : []),
    ...(!isVerifier ? [{ id: 'customers', label: 'Customers', shortLabel: 'Clients', icon: Users, section: 'Workspace' }] : []),
    ...(activeAgent.agentType === 'visa_verifier' ? [
      { id: 'verification-applications', label: 'Paid Applications', shortLabel: 'Reviews', icon: FileText, href: '/agent/visa-verifications', section: 'Workspace' },
    ] : []),
    {
      id: 'posts',
      label: `Posts (${postsCount})`,
      shortLabel: 'Posts',
      icon: FileText,
      section: 'Content',
    },
    {
      id: 'videos',
      label: `Videos (${videosCount})`,
      shortLabel: 'Videos',
      icon: Video,
      section: 'Content',
    },
    { id: 'branding', label: 'Branding', shortLabel: 'Brand', icon: Briefcase, section: 'Business' },
    { id: 'subscription', label: isVerifier ? 'Review fee' : 'Billing', shortLabel: isVerifier ? 'Fee' : 'Billing', icon: CreditCard, section: 'Business' },
  ];

  const selectWorkspaceTab = (id, threadId) => {
    setWorkspaceTab(id);
    if (id === 'messages') {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set('tab', 'messages');
        if (threadId) next.set('thread', threadId);
        else next.delete('thread');
        return next;
      });
    } else if (searchParams.get('tab') || searchParams.get('thread')) {
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete('tab');
        next.delete('thread');
        return next;
      });
    }
  };

  function openCustomerChat(threadId) {
    if (!threadId) return;
    selectWorkspaceTab('messages', threadId);
  }

  return (
    <PortalWorkspace
      title="Agent Workspace"
      items={agentTabs}
      mobileItems={isVerifier ? ['overview', 'verification-applications', 'branding', 'subscription'] : ['overview', 'messages', 'customers', 'subscription']}
      active={workspaceTab}
      onSelect={selectWorkspaceTab}
      onLogout={logoutAgent}
      action={
        <Link to={`/specialists/${activeAgent.id}`} className="inline-flex min-h-8 shrink-0 items-center gap-1.5 rounded-lg border border-[#d6e5fa] bg-[#edf4ff] px-2.5 text-xs font-semibold text-[#0847BA] hover:bg-[#e1edff]">
          <ExternalLink aria-hidden="true" className="size-3.5" /> Profile
        </Link>
      }
    >
        {workspaceTab !== 'overview' && <AgentAccountSummary activeAgent={activeAgent} planObj={currentPlanObj} />}

        {workspaceTab === 'overview' && (
          <>
            <PortalIntro
              eyebrow={catMeta.label}
              title={activeAgent.agency || activeAgent.name}
              description={assignedCountry ? `Assigned destination: ${assignedCountry.name}` : catMeta.note}
              action={isVerifier
                ? <Link to="/agent/visa-verifications" className="btn-brand-blue inline-flex min-h-10 items-center rounded-[10px] px-3 text-sm font-semibold">Open verification inbox</Link>
                : <button type="button" className="btn-brand-blue inline-flex min-h-10 cursor-pointer items-center rounded-[10px] px-3 text-sm font-semibold" onClick={() => selectWorkspaceTab('messages')}>Open messages</button>}
              statLabel={isVerifier ? 'Applications received' : 'Published content'}
              statValue={isVerifier ? verification.received : postsCount + videosCount}
              statDetail={isVerifier ? `${verification.received - verification.completed} awaiting review` : `${postsCount} posts · ${videosCount} videos`}
              icon={isVerifier ? FileText : FileText}
            />
            <PortalMetrics items={isVerifier ? [
              { label: 'Completed reviews', value: verification.completed, icon: FileText },
              { label: 'Pending reviews', value: verification.received - verification.completed, icon: Users },
              { label: 'Live review fees', value: `INR ${verification.liveFees.toLocaleString('en-IN')}`, detail: 'Captured customer payments', icon: CreditCard },
            ] : [
              { label: 'Days remaining', value: daysLeft, detail: `Access until ${membershipDate(activeAgent.subscriptionExpiresAt)}`, icon: CreditCard },
              { label: 'Current term fee', value: `INR ${activeAgent.subscriptionFeeInr.toLocaleString('en-IN')}`, detail: currentPlanObj?.displayName || catMeta.label, icon: CreditCard },
              { label: 'Posts', value: postsCount, icon: FileText },
              ...(assignedCountry ? [{ label: 'Assigned country', value: assignedCountry.name, icon: Globe2 }] : [{ label: 'Videos', value: videosCount, icon: Video }]),
            ]} />
            <div className="grid gap-4 xl:grid-cols-2">
              {isVerifier ? (
                <PortalBarChart title="Review progress" rows={[{ label: 'Completed', value: verification.completed, total: verification.received }]} />
              ) : (
                <PortalBarChart
                  title="Workspace focus"
                  description="Keep chats and content active for customers."
                  emptyText="Open Messages or publish a post to get started."
                  rows={[
                    { label: 'Posts', value: postsCount },
                    { label: 'Videos', value: videosCount },
                  ]}
                />
              )}
              <PortalBarChart title="Published content" description="Posts and videos on your specialist profile." emptyText="Publish a post or upload a work video to get started." rows={[
                { label: 'Posts', value: postsCount },
                { label: 'Videos', value: videosCount },
              ]} />
            </div>
          </>
        )}

        {!isVerifier && workspaceTab === 'messages' && (
          <div className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-[#142a49] sm:text-base">Messages</h2>
              <p className="text-xs text-[#52647b]">In-app chats from customers with an active country pass.</p>
            </div>
            <ChatShell
              role="agent"
              listUrl="/api/agent/chat/threads"
              messagesUrl={(id) => `/api/agent/chat/threads/${id}/messages`}
              sendUrl={(id) => `/api/agent/chat/threads/${id}/messages`}
              token={localStorage.getItem('visaigo_agent_token')}
              initialThreadId={chatThreadFromUrl}
              onNotify={showToast}
            />
          </div>
        )}

        {!isVerifier && workspaceTab === 'customers' && (
          <AgentCustomers onOpenChat={openCustomerChat} onNotify={showToast} />
        )}

        {workspaceTab === 'posts' && (
          <AgentShowcase key="posts" kind="post" items={activeAgent.posts || []}
            uploadMedia={uploadFileToServer} saveItem={saveAgentPost} deleteItem={deleteAgentPost} />
        )}

        {workspaceTab === 'videos' && (
          <AgentShowcase key="videos" kind="video" items={activeAgent.workShowcaseVideos || []}
            uploadMedia={uploadFileToServer} saveItem={saveAgentShowcaseVideo} deleteItem={deleteAgentShowcaseVideo} />
        )}

        {workspaceTab === 'branding' && (
          <form onSubmit={saveBranding} className="w-full overflow-hidden rounded-2xl border border-[#dce7f6] bg-white shadow-[0_6px_22px_-14px_#17396755]">
            <header className="flex items-start gap-3 border-b border-[#e0e9f7] bg-linear-to-br from-white to-[#edf4ff] p-4 sm:p-6">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e1edff] text-[#0847BA]">
                <Briefcase aria-hidden="true" className="size-5" />
              </span>
              <div>
                <h2 className="text-xl font-semibold tracking-tight text-[#142a49] sm:text-2xl">Public business profile</h2>
                <p className="mt-1 text-sm text-[#52647b]">Update the details customers see on your specialist page.</p>
              </div>
            </header>

            <div className="space-y-6 p-4 sm:p-6">
              <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#e0e9f7] bg-[#f6f9ff] p-4">
                <div className="grid size-18 shrink-0 place-items-center rounded-xl border border-[#dce7f6] bg-white p-2 sm:size-20">
                  <img src={editBrandLogo || activeAgent.avatar} alt="Business logo preview" className="size-full object-contain" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#142a49]">Business logo</p>
                  <p id="branding-logo-help" className="mt-0.5 text-xs text-[#52647b]">JPG, PNG or WebP up to 5 MB.</p>
                  <input id="branding-logo" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleLogoUpload}
                    disabled={uploadingLogo || savingBranding} aria-describedby="branding-logo-help" className="peer sr-only" />
                  <label htmlFor="branding-logo" className="mt-2 inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border border-[#cddff9] bg-white px-3 text-sm font-semibold text-[#0847BA] hover:bg-[#edf4ff] peer-focus-visible:outline-2 peer-focus-visible:outline-[#0847BA] peer-disabled:cursor-default peer-disabled:opacity-60">
                    <UploadCloud aria-hidden="true" className="size-4" />{uploadingLogo ? 'Uploading…' : 'Choose logo'}
                  </label>
                </div>
              </div>

              <div className="grid gap-4 text-sm font-semibold text-[#344e70] md:grid-cols-2 xl:grid-cols-3">
                <label>Agency or business name
                  <input type="text" autoComplete="organization" maxLength={160} placeholder="Your agency name" value={editAgency} onChange={(event) => setEditAgency(event.target.value)} className={brandingField} />
                </label>
                <label>Brand tagline
                  <input type="text" maxLength={220} placeholder="A short line about your business" value={editTagline} onChange={(event) => setEditTagline(event.target.value)} className={brandingField} />
                </label>
                <label>Business website
                  <input type="url" autoComplete="url" maxLength={255} pattern="https?://.+" placeholder="https://youragency.com" value={editWebsite} onChange={(event) => setEditWebsite(event.target.value)} className={brandingField} />
                </label>
                <label>Office city or address
                  <input type="text" autoComplete="street-address" maxLength={255} placeholder="Your office address" value={editOfficeAddr} onChange={(event) => setEditOfficeAddr(event.target.value)} className={brandingField} />
                </label>
                <label className="md:col-span-2">Services offered
                  <input type="text" aria-describedby="branding-services-help" placeholder="Document review, eligibility guidance" value={editServices} onChange={(event) => setEditServices(event.target.value)} className={brandingField} />
                  <span id="branding-services-help" className="mt-1 block text-xs font-normal text-[#52647b]">Separate each service with a comma.</span>
                </label>
                <label className="md:col-span-2 xl:col-span-3">About the business
                  <textarea rows={4} placeholder="Tell customers what your business does and how you can help." value={editBio} onChange={(event) => setEditBio(event.target.value)} className={`${brandingField} resize-y`} />
                </label>
              </div>
              {brandingError && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">{brandingError}</p>}
            </div>

            <footer className="flex justify-end border-t border-[#e0e9f7] bg-[#f8fbff] p-4 sm:px-6">
              <button type="submit" disabled={savingBranding || uploadingLogo} className="btn-brand-blue inline-flex min-h-11 w-full items-center justify-center rounded-xl px-5 text-sm font-semibold enabled:cursor-pointer disabled:opacity-60 sm:w-auto">
                {savingBranding ? 'Saving…' : 'Save business branding'}
              </button>
            </footer>
          </form>
        )}

        {workspaceTab === 'subscription' && membership}
    </PortalWorkspace>
  );
}
