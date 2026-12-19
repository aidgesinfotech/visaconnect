import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { openCheckout } from '../components/checkout';
import { COUNTRIES as FALLBACK_COUNTRIES } from '../data/mockData';
import { disconnectChatSocket } from '../utils/chatSocket';

const TOKEN_KEYS = {
  customer: 'visaigo_customer_token',
  agent: 'visaigo_agent_token',
};

const DemoContext = createContext(null);

async function apiFetch(url, { method = 'GET', body, token, isFormData = false, download = false } = {}) {
  const headers = {};
  if (!isFormData) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    credentials: 'include',
    cache: token ? 'no-store' : undefined,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  if (download && res.ok) return res.blob();
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw Object.assign(new Error(data.error || `Request failed (${res.status})`), { status: res.status });
  }
  return data;
}

async function loadSessionData(request) {
  for (const delay of [500, 1000, 2000, 3000]) {
    try {
      return await request();
    } catch (error) {
      if (error.status && error.status < 500) throw error;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  return request();
}

const visaVerificationRequest = (role, suffix = '', options = {}) =>
  apiFetch(`/api/${role}/visa-verifications${suffix}`, { ...options, token: localStorage.getItem(TOKEN_KEYS[role]) });

export function DemoProvider({ children }) {
  const navigate = useNavigate();
  const [billing, setBilling] = useState({ passFeeInr: 99, passDays: 1 });
  const [countries, setCountries] = useState(FALLBACK_COUNTRIES);
  const [agentPlans, setAgentPlans] = useState([
    {
      agentType: 'visa',
      displayName: 'Visa Consultant',
      planTitle: 'Global Visa Partner Pro',
      monthlyFeeInr: 5000,
      customerAccessType: 'paid_24h',
      customerPassFeeInr: 99,
      description: 'Monthly partner listing across licensed countries.',
      features: [],
    },
    {
      agentType: 'student_loan',
      displayName: 'Student Loan Specialist',
      planTitle: 'Education Finance Partner',
      monthlyFeeInr: 3500,
      customerAccessType: 'free_home',
      customerPassFeeInr: 0,
      description: 'Displayed FREE to students on the Home Page.',
      features: [],
    },
    {
      agentType: 'passport',
      displayName: 'Passport Agent',
      planTitle: 'Passport Desk Partner',
      monthlyFeeInr: 2500,
      customerAccessType: 'free_home',
      customerPassFeeInr: 0,
      description: 'Displayed FREE to customers on the Home Page.',
      features: [],
    },
    {
      agentType: 'flight_ticket',
      displayName: 'Flight Ticket Agent',
      planTitle: 'Airfare & Itinerary Partner',
      monthlyFeeInr: 3000,
      customerAccessType: 'free_home',
      customerPassFeeInr: 0,
      description: 'Displayed FREE to travelers on the Home Page.',
      features: [],
    },
  ]);
  const [agents, setAgents] = useState([]);
  const [customerLeads, setCustomerLeads] = useState([]);
  const [agentLeads, setAgentLeads] = useState([]);
  const [activeCustomer, setActiveCustomer] = useState(null);
  const [activeAgent, setActiveAgent] = useState(null);
  const [adminOverview, setAdminOverview] = useState(null);
  const [adminLoading, setAdminLoading] = useState(true);
  const activeAdmin = adminOverview?.admin ?? null;
  const adminSessionVersion = useRef(0);
  const [siteSettings, setSiteSettings] = useState({
    brandName: 'VISAIGO',
    tagline: 'Fly · Travel · Settle · Thrive',
    logoUrl: '/logo.png',
    supportEmail: 'support@visaigo.com',
    supportPhone: '+91 98200 11223',
    whatsappNumber: '+919820011223',
    officeAddress: 'Bandra Kurla Complex, Mumbai · Surat · London · Toronto',
    footerDescription:
      'Global visa advisory, student loans, passport assistance, and airfare desk powered by verified specialists across 195 countries.',
    socialInstagram: 'https://instagram.com/visaigo',
    socialLinkedin: 'https://linkedin.com/company/visaigo',
    socialYoutube: 'https://youtube.com/@visaigo',
    socialFacebook: 'https://facebook.com/visaigo',
    socialX: 'https://x.com/visaigo',
  });
  const [loading, setLoading] = useState(true);

  const [toasts, setToasts] = useState([]);
  const toastSequence = useRef(0);

  const showToast = useCallback((message, type = 'success') => {
    const id = ++toastSequence.current;
    setToasts((current) => [...current, { id, message, type }].slice(-5));
  }, []);
  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const adminFetch = useCallback(async (url, options) => {
    const version = adminSessionVersion.current;
    try {
      return await apiFetch(url, options);
    } catch (error) {
      if (error.status === 401 && version === adminSessionVersion.current) {
        setAdminOverview(null);
      }
      throw error;
    }
  }, []);

  const refreshAdminOverview = useCallback(async () => {
    const version = adminSessionVersion.current;
    const overview = await loadSessionData(() => adminFetch('/api/admin/overview'));
    if (version === adminSessionVersion.current) setAdminOverview(overview);
  }, [adminFetch]);

  const hydrateFromBackend = useCallback(async () => {
    const restoreRole = async (role, accountKey, setAccount, setRoleLeads) => {
      const storageKey = TOKEN_KEYS[role];
      const token = localStorage.getItem(storageKey);
      if (!token) {
        setAccount(null);
        setRoleLeads([]);
        return;
      }
      const data = await loadSessionData(() => apiFetch(`/api/bootstrap?session=${role}`, { token }));
      if (localStorage.getItem(storageKey) !== token) return;
      const account = data[accountKey];
      if (!account) localStorage.removeItem(storageKey);
      setAccount(account || null);
      setRoleLeads(account ? data.leads || [] : []);
    };

    const publicData = loadSessionData(() => apiFetch('/api/bootstrap')).then((data) => {
      if (data.billing) {
        setBilling({
          passFeeInr: data.billing.passFeeInr,
          passDays:
            data.billing.passDays
            ?? Math.max(1, Math.round(Number(data.billing.passHours || 24) / 24)),
        });
      }
      setCountries(data.countries || FALLBACK_COUNTRIES);
      if (data.agentPlans?.length) setAgentPlans(data.agentPlans);
      if (data.siteSettings) setSiteSettings(data.siteSettings);
      setAgents(data.agents || []);
    });
    const results = await Promise.allSettled([
      publicData,
      restoreRole('customer', 'currentCustomer', setActiveCustomer, setCustomerLeads),
      restoreRole('agent', 'currentAgent', setActiveAgent, setAgentLeads),
    ]);
    for (const result of results) {
      if (result.status === 'rejected') console.error('Workspace refresh failed:', result.reason);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    hydrateFromBackend();
    refreshAdminOverview()
      .catch((error) => {
        if (error.status !== 401) showToast('Could not load admin data. Please try again.', 'error');
      })
      .finally(() => setAdminLoading(false));
  }, [hydrateFromBackend, refreshAdminOverview, showToast]);

  useEffect(() => {
    function syncSession(event) {
      if (event.key === TOKEN_KEYS.agent || event.key === TOKEN_KEYS.customer || event.key === null) {
        hydrateFromBackend();
      }
    }
    window.addEventListener('storage', syncSession);
    return () => window.removeEventListener('storage', syncSession);
  }, [hydrateFromBackend]);

  // --- Shared Hostinger FTP Upload & Delete helpers ---
  const uploadFileToServer = async (file, folder, role = 'agent') => {
    const fd = new FormData();
    fd.append('file', file);
    return apiFetch(role === 'admin' ? '/api/admin/media' : `/api/upload?folder=${encodeURIComponent(folder)}`, {
      token: role === 'admin' ? undefined : localStorage.getItem(TOKEN_KEYS[role]),
      method: 'POST',
      body: fd,
      isFormData: true,
    });
  };

  // ================= CUSTOMER FLOWS =================
  const registerCustomerAccount = async ({ name, email, phone, password }) => {
    try {
      const data = await apiFetch('/api/auth/customer/register', {
        method: 'POST',
        token: localStorage.getItem(TOKEN_KEYS.customer),
        body: { name, email, phone, password },
      });
      localStorage.setItem(TOKEN_KEYS.customer, data.token);
      setActiveCustomer(data.customer);
      showToast(`Welcome ${data.customer.name}! Complete passport verification next.`);
      return data.customer;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const loginCustomerWithCredentials = async (email, password) => {
    try {
      const data = await apiFetch('/api/auth/customer/login', {
        method: 'POST',
        token: localStorage.getItem(TOKEN_KEYS.customer),
        body: { email, password },
      });
      localStorage.setItem(TOKEN_KEYS.customer, data.token);
      setActiveCustomer(data.customer);
      await hydrateFromBackend();
      showToast(`Signed in as ${data.customer.name}.`);
      return data.customer;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const logoutCustomer = async () => {
    const token = localStorage.getItem(TOKEN_KEYS.customer);
    try {
      if (token) await apiFetch('/api/auth/customer/logout', { method: 'POST', token });
      if (localStorage.getItem(TOKEN_KEYS.customer) !== token) return;
      localStorage.removeItem(TOKEN_KEYS.customer);
      disconnectChatSocket();
      setActiveCustomer(null);
      setCustomerLeads([]);
      showToast('Signed out from Customer Portal.', 'info');
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const submitCustomerPassport = async (_custId, passportDetails) => {
    const token = localStorage.getItem(TOKEN_KEYS.customer);
    const data = await apiFetch('/api/customer/verify-passport', {
      method: 'POST',
      token,
      body: { ...passportDetails },
    });
    setActiveCustomer(data.customer);
    showToast(
      data.demoMode
        ? 'Demo verify OK. Add ID Analyzer API key for live OCR.'
        : 'Passport verified via ID Analyzer. Select your destination country.'
    );
    return data.customer;
  };

  const selectCustomerCountry = async (countryId) => {
    try {
      const token = localStorage.getItem(TOKEN_KEYS.customer);
      const data = await apiFetch('/api/customer/select-country', {
        method: 'POST',
        token,
        body: { countryId },
      });
      setActiveCustomer(data.customer);
      await hydrateFromBackend();
      const chosen = countries.find((c) => c.id === countryId);
      showToast(`Target country set to ${chosen?.name || countryId}!`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const checkout = (purpose, payload) => {
    const role = purpose === 'membership' ? 'agent' : 'customer';
    const owner = role === 'agent' ? activeAgent : activeCustomer;
    const token = localStorage.getItem(TOKEN_KEYS[role]);
    if (!owner || !token) throw new Error('Sign in to continue.');
    return openCheckout((url, body) => apiFetch(url, { method: 'POST', token, body }), purpose, owner.id, payload);
  };

  const purchaseCustomerCountryPass = async (countryId) => {
    try {
      const result = await checkout('pass', { countryId, expectedAmount: billing.passFeeInr, expectedDurationDays: billing.passDays });
      if (result.demo) {
        await hydrateFromBackend();
        showToast('Demo payment completed. Your destination pass is active.');
        return;
      }
      await hydrateFromBackend();
      showToast('Your destination pass is active.');
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const toggleSavedDestination = async (countryId) => {
    const token = localStorage.getItem(TOKEN_KEYS.customer);
    if (!token) return;
    const data = await apiFetch('/api/customer/toggle-saved', {
      method: 'POST',
      token,
      body: { countryId },
    });
    setActiveCustomer(data.customer);
  };

  const getCountryPassStatus = (customer, countryId, nowMs = Date.now()) => {
    const pass = customer?.countryPasses?.[countryId] || null;
    if (!pass) {
      return { active: false, expired: false, expiresAt: null, remainingMs: 0, pass: null };
    }
    const remainingMs = Math.max(0, (pass.expiresAt || 0) - nowMs);
    const active = remainingMs > 0;
    return { active, expired: !active, expiresAt: pass.expiresAt, remainingMs, pass };
  };

  // ================= AGENT FLOWS =================
  const loginAgentWithCredentials = async (email, password) => {
    try {
      const data = await apiFetch('/api/auth/agent/login', {
        method: 'POST',
        token: localStorage.getItem(TOKEN_KEYS.agent),
        body: { email, password },
      });
      localStorage.setItem(TOKEN_KEYS.agent, data.token);
      setActiveAgent(data.agent);
      await hydrateFromBackend();
      showToast(`Signed in as ${data.agent.name}.`);
      return data.agent;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const refreshAgentActivity = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEYS.agent);
    if (!token) return;
    const data = await apiFetch('/api/agent/activity', { token });
    if (localStorage.getItem(TOKEN_KEYS.agent) !== token) return;
    setActiveAgent(data.agent);
    setAgentLeads(data.leads);
  }, []);

  const logoutAgent = async () => {
    const token = localStorage.getItem(TOKEN_KEYS.agent);
    try {
      if (token) await apiFetch('/api/auth/agent/logout', { method: 'POST', token });
      if (localStorage.getItem(TOKEN_KEYS.agent) !== token) return;
      localStorage.removeItem(TOKEN_KEYS.agent);
      disconnectChatSocket();
      setActiveAgent(null);
      setAgentLeads([]);
      showToast('Signed out from Agent Portal.', 'info');
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const updateAgentBranding = async (payload) => {
    const token = localStorage.getItem(TOKEN_KEYS.agent);
    const data = await apiFetch('/api/agent/branding', {
      method: 'PUT',
      token,
      body: payload,
    });
    setActiveAgent(data.agent);
    await hydrateFromBackend();
    showToast('Business branding updated.');
    return data.agent;
  };

  const saveAgentShowcaseVideo = async (videoId, video) => {
    const token = localStorage.getItem(TOKEN_KEYS.agent);
    const url = videoId ? `/api/agent/showcase-video/${encodeURIComponent(videoId)}` : '/api/agent/showcase-video';
    const data = await apiFetch(url, { method: videoId ? 'PUT' : 'POST', token, body: video });
    setActiveAgent(data.agent);
    await hydrateFromBackend();
    showToast(videoId ? 'Work video updated.' : 'Work video published.');
  };

  const deleteAgentShowcaseVideo = async (videoId) => {
    const token = localStorage.getItem(TOKEN_KEYS.agent);
    const data = await apiFetch(`/api/agent/showcase-video/${encodeURIComponent(videoId)}`, { method: 'DELETE', token });
    setActiveAgent(data.agent);
    await hydrateFromBackend();
    showToast('Video removed from showcase.', 'info');
  };

  const saveAgentPost = async (postId, post) => {
    const token = localStorage.getItem(TOKEN_KEYS.agent);
    const url = postId ? `/api/agent/posts/${encodeURIComponent(postId)}` : '/api/agent/posts';
    const data = await apiFetch(url, { method: postId ? 'PUT' : 'POST', token, body: post });
    setActiveAgent(data.agent);
    await hydrateFromBackend();
    showToast(postId ? 'Post updated.' : 'Post published.');
  };

  const deleteAgentPost = async (postId) => {
    const token = localStorage.getItem(TOKEN_KEYS.agent);
    const data = await apiFetch(`/api/agent/posts/${postId}`, {
      method: 'DELETE',
      token,
    });
    setActiveAgent(data.agent);
    await hydrateFromBackend();
    showToast('Post deleted.', 'info');
  };

  const activateAgentSubscription = async (termId) => {
    try {
      const plan = agentPlans.find(({ agentType }) => agentType === activeAgent?.agentType);
      const term = plan?.terms?.find(({ id }) => id === termId);
      if (!term) throw new Error('Your membership plan is unavailable.');
      const result = await checkout('membership', { membershipTerm: term.id, expectedAmount: term.feeInr, expectedDurationHours: term.durationDays * 24 });
      if (result.demo) {
        await hydrateFromBackend();
        showToast('Demo payment completed. Your membership is active.');
        return;
      }
      await hydrateFromBackend();
      showToast('Your membership payment was confirmed.');
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  // ================= LEADS & CHAT =================
  const openChat = async ({
    agent,
    country,
    packageInfo,
    isFreeHomeConnect = false,
  }) => {
    const pkgTitle =
      packageInfo?.title ||
      (isFreeHomeConnect
        ? `${agent.agentType.replace('_', ' ').toUpperCase()} Free Inquiry`
        : 'Visa Consultation');
    const countryName = country?.name || agent.brandTagline || 'Global';
    const message = `Hello ${agent.name} (${agent.agency}), I saw your verified profile on VISAIGO and want guidance for ${countryName} — ${pkgTitle}.`;

    if (!activeCustomer) {
      showToast('Sign in to open an in-app chat.', 'info');
      navigate('/customer');
      return null;
    }
    try {
      const data = await apiFetch('/api/chat/threads', {
        method: 'POST',
        token: localStorage.getItem(TOKEN_KEYS.customer),
        body: {
          countryId: country?.id || '',
          agentId: agent.id,
          packageTitle: pkgTitle,
          messagePreview: message,
        },
      });
      hydrateFromBackend();
      const threadId = data.thread?.id;
      navigate(threadId ? `/customer?tab=chats&thread=${encodeURIComponent(threadId)}` : '/customer?tab=chats');
      showToast(data.created ? 'Chat started with your specialist.' : 'Opening your existing chat.');
      return data.thread || null;
    } catch (error) {
      showToast(error.message, 'error');
      return null;
    }
  };

  const updateLeadStatus = async (leadId, status, role = 'agent') => {
    if (role === 'admin') {
      await adminFetch(`/api/admin/leads/${leadId}/status`, { method: 'PATCH', body: { status } });
    } else {
      await apiFetch(`/api/leads/${leadId}/status`, {
        method: 'PATCH',
        token: localStorage.getItem(TOKEN_KEYS.agent),
        body: { status },
      });
    }
    if (role === 'admin') {
      await refreshAdminOverview();
    } else {
      setAgentLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
    }
    showToast(`Lead marked as "${status}".`);
  };

  // ================= ADMIN FLOWS =================
  const adminUpdateSiteSettings = async (payload) => {
    const data = await adminFetch('/api/admin/settings', {
      method: 'PUT',
      body: payload,
    });
    if (data.siteSettings) setSiteSettings(data.siteSettings);
    await refreshAdminOverview();
    showToast('Brand logo, business details & social links updated live!');
    return data.siteSettings;
  };

  const loginAdminWithCredentials = async (email, password) => {
    try {
      const data = await apiFetch('/api/auth/admin/login', {
        method: 'POST',
        body: { email, password },
      });
      adminSessionVersion.current += 1;
      await refreshAdminOverview();
      showToast('Signed in to VISAIGO Admin Console.');
      return data.admin;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const logoutAdmin = async () => {
    try {
      await apiFetch('/api/auth/admin/logout', { method: 'POST' });
      disconnectChatSocket();
      adminSessionVersion.current += 1;
      setAdminOverview(null);
      showToast('Signed out from Admin Console.', 'info');
    } catch (error) {
      showToast(error.message, 'error');
    }
  };

  const adminManageAgent = async (method, id, body) => {
    await adminFetch(id ? `/api/admin/agents/${encodeURIComponent(id)}` : '/api/admin/agents', { method, body });
    await Promise.all([refreshAdminOverview(), hydrateFromBackend()]);
  };

  const adminSetCustomerVerification = async (customerId, status) => {
    const decision = status === 'verified' ? 'approve' : 'reject';
    await adminFetch('/api/admin/verify-customer', {
      method: 'POST',
      body: { customerId, decision },
    });
    await refreshAdminOverview();
    showToast(`Customer KYC ${status}.`);
  };

  const adminManageCustomer = async (method, id, body) => {
    const path = id
      ? `/api/admin/customers/${encodeURIComponent(id)}`
      : '/api/admin/customers';
    await adminFetch(path, { method, body });
    await refreshAdminOverview();
  };

  const saveBilling = async (body) => {
    const settings = await adminFetch('/api/admin/billing', { method: 'PUT', body });
    setBilling({
      passFeeInr: settings.passFeeInr,
      passDays:
        settings.passDays
        ?? Math.max(1, Math.round(Number(settings.passHours || 24) / 24)),
    });
    await refreshAdminOverview();
    return settings;
  };

  const readAgentRequests = useCallback((status, page) =>
    adminFetch(`/api/admin/agent-requests?status=${encodeURIComponent(status)}&page=${page}`), [adminFetch]);

  const reviewAgentRequest = async (id, body) => {
    const result = await adminFetch(`/api/admin/agent-requests/${encodeURIComponent(id)}/review`, { method: 'POST', body });
    refreshAdminOverview().catch((error) => showToast(error.message, 'error'));
    return result;
  };

  const saveAgentPlan = async (type, term, body) => {
    await adminFetch(`/api/admin/agent-plans/${encodeURIComponent(type)}/${encodeURIComponent(term)}`, { method: 'PUT', body });
    await Promise.all([refreshAdminOverview(), hydrateFromBackend()]);
  };
  const readGoogleSettings = useCallback(() => adminFetch('/api/admin/google-login'), [adminFetch]);
  const saveGoogleSettings = (body) => adminFetch('/api/admin/google-login', { method: 'PUT', body });
  const readAiSettings = useCallback(() => adminFetch('/api/admin/ai-assistant'), [adminFetch]);
  const saveAiSettings = (body) => adminFetch('/api/admin/ai-assistant', { method: 'PUT', body });
  const readVisaVerifySettings = useCallback(() => adminFetch('/api/admin/visa-verify'), [adminFetch]);
  const saveVisaVerifySettings = (body) => adminFetch('/api/admin/visa-verify', { method: 'PUT', body });

  const completeGoogleSignIn = useCallback(async () => {
    const { token } = await apiFetch('/api/auth/customer/google/exchange', {
      method: 'POST',
      token: localStorage.getItem(TOKEN_KEYS.customer),
    });
    localStorage.setItem(TOKEN_KEYS.customer, token);
    await hydrateFromBackend();
  }, [hydrateFromBackend]);

  const readGoogleConnection = useCallback(() =>
    apiFetch('/api/auth/customer/google/linked', { token: localStorage.getItem(TOKEN_KEYS.customer) }), []);
  const linkGoogleAccount = async () => {
    const { url } = await apiFetch('/api/auth/customer/google/link', {
      method: 'POST', token: localStorage.getItem(TOKEN_KEYS.customer),
    });
    window.location.assign(url);
  };

  const updateCustomerPhone = async (phone) => {
    const data = await apiFetch('/api/customer/phone', {
      method: 'PUT', token: localStorage.getItem(TOKEN_KEYS.customer), body: { phone },
    });
    setActiveCustomer(data.customer);
  };

  const readPaymentSettings = useCallback(() => adminFetch('/api/admin/payment-settings'), [adminFetch]);
  const savePaymentSettings = (body) => adminFetch('/api/admin/payment-settings', { method: 'PUT', body });
  const readAgentSubscription = (id) => adminFetch(`/api/admin/agents/${encodeURIComponent(id)}/subscription`);

  return (
    <DemoContext.Provider
      value={{
        loading,
        billing,
        checkout,
        saveBilling,
        saveAgentPlan,
        readPaymentSettings,
        readGoogleSettings,
        saveGoogleSettings,
        readAiSettings,
        saveAiSettings,
        readVisaVerifySettings,
        saveVisaVerifySettings,
        completeGoogleSignIn,
        readGoogleConnection,
        linkGoogleAccount,
        updateCustomerPhone,
        savePaymentSettings,
        readAgentSubscription,
        readAgentRequests,
        reviewAgentRequest,
        countries,
        agentPlans,
        agents,
        customerLeads,
        agentLeads,
        siteSettings,
        activeCustomer,
        activeAgent,
        activeAdmin,
        adminOverview,
        adminLoading,
        isAdminLoggedIn: Boolean(activeAdmin),
        toasts,
        dismissToast,
        showToast,
        uploadFileToServer,
        hydrateFromBackend,
        // Customer
        registerCustomerAccount,
        loginCustomerWithCredentials,
        logoutCustomer,
        submitCustomerPassport,
        selectCustomerCountry,
        purchaseCustomerCountryPass,
        toggleSavedDestination,
        getCountryPassStatus,
        visaVerificationRequest,
        // Agent
        loginAgentWithCredentials,
        logoutAgent,
        refreshAgentActivity,
        updateAgentBranding,
        saveAgentShowcaseVideo,
        deleteAgentShowcaseVideo,
        saveAgentPost,
        deleteAgentPost,
        activateAgentSubscription,
        // Leads & Chat
        openChat,
        updateLeadStatus,
        // Admin
        loginAdminWithCredentials,
        logoutAdmin,
        refreshAdminOverview,
        adminFetch,
        adminManageAgent,
        adminManageCustomer,
        adminSetCustomerVerification,
        adminUpdateSiteSettings,
      }}
    >
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used within DemoProvider');
  return ctx;
}
