import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { COUNTRIES as FALLBACK_COUNTRIES, CUSTOMER_COUNTRY_PASS_INR } from '../data/mockData';

const TOKEN_KEYS = {
  customer: 'visaigo_customer_token',
  agent: 'visaigo_agent_token',
  admin: 'visaigo_admin_token',
};

const DemoContext = createContext(null);

async function apiFetch(url, { method = 'GET', body, token, isFormData = false } = {}) {
  const headers = {};
  if (!isFormData) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(url, {
    method,
    headers,
    body: isFormData ? body : body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function DemoProvider({ children }) {
  const [countries, setCountries] = useState(FALLBACK_COUNTRIES);
  const [agentPlans, setAgentPlans] = useState([
    {
      agentType: 'visa',
      displayName: 'Visa Consultant',
      planTitle: 'Global Visa Partner Pro',
      monthlyFeeInr: 5000,
      customerAccessType: 'paid_24h',
      customerPassFeeInr: 499,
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
  const [customers, setCustomers] = useState([]);
  const [leads, setLeads] = useState([]);
  const [logs, setLogs] = useState([]);
  const [activeCustomer, setActiveCustomer] = useState(null);
  const [activeAgent, setActiveAgent] = useState(null);
  const [activeAdmin, setActiveAdmin] = useState(null);
  const [siteSettings, setSiteSettings] = useState({
    brandName: 'VISAIGO',
    tagline: 'Fly · Travel · Settle · Thrive',
    logoUrl: '/logo.png',
    supportEmail: 'support@visaigo.in',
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

  const [toast, setToast] = useState(null);
  const [whatsappModal, setWhatsappModal] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3800 ? null : prev));
    }, 4000);
  }, []);

  const hydrateFromBackend = useCallback(async () => {
    try {
      const custToken = localStorage.getItem(TOKEN_KEYS.customer);
      const agentToken = localStorage.getItem(TOKEN_KEYS.agent);
      const adminToken = localStorage.getItem(TOKEN_KEYS.admin);

      const publicBoot = await apiFetch('/api/bootstrap');
      setCountries(publicBoot.countries || FALLBACK_COUNTRIES);
      if (publicBoot.agentPlans?.length) setAgentPlans(publicBoot.agentPlans);
      if (publicBoot.siteSettings) setSiteSettings(publicBoot.siteSettings);
      setAgents(publicBoot.agents || []);

      if (custToken) {
        try {
          const cBoot = await apiFetch('/api/bootstrap', { token: custToken });
          if (cBoot.currentCustomer) {
            setActiveCustomer(cBoot.currentCustomer);
            if (cBoot.leads) setLeads(cBoot.leads);
          } else {
            localStorage.removeItem(TOKEN_KEYS.customer);
          }
        } catch {
          localStorage.removeItem(TOKEN_KEYS.customer);
        }
      }

      if (agentToken) {
        try {
          const aBoot = await apiFetch('/api/bootstrap', { token: agentToken });
          if (aBoot.currentAgent) {
            setActiveAgent(aBoot.currentAgent);
            if (!custToken && aBoot.leads) setLeads(aBoot.leads);
          } else {
            localStorage.removeItem(TOKEN_KEYS.agent);
          }
        } catch {
          localStorage.removeItem(TOKEN_KEYS.agent);
        }
      }

      if (adminToken) {
        try {
          const adm = await apiFetch('/api/admin/overview', { token: adminToken });
          setActiveAdmin({ id: 'admin-1', name: 'Super Admin', email: 'admin@visaigo.com' });
          setAgents(adm.agents || []);
          setCustomers(adm.customers || []);
          setLeads(adm.leads || []);
          setLogs(adm.logs || []);
          if (adm.agentPlans?.length) setAgentPlans(adm.agentPlans);
          if (adm.siteSettings) setSiteSettings(adm.siteSettings);
        } catch {
          localStorage.removeItem(TOKEN_KEYS.admin);
        }
      }
    } catch (err) {
      console.error('Bootstrap failed:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    hydrateFromBackend();
  }, [hydrateFromBackend]);

  // --- Shared Hostinger FTP Upload & Delete helpers ---
  const uploadFileToServer = async (file, folder = 'uploads') => {
    const fd = new FormData();
    fd.append('file', file);
    return apiFetch(`/api/upload?folder=${encodeURIComponent(folder)}`, {
      method: 'POST',
      body: fd,
      isFormData: true,
    });
  };

  const deleteFileFromFtp = async (url) => {
    return apiFetch('/api/upload', { method: 'DELETE', body: { url } });
  };

  // ================= CUSTOMER FLOWS =================
  const registerCustomerAccount = async ({ name, email, phone, password }) => {
    try {
      const data = await apiFetch('/api/auth/customer/register', {
        method: 'POST',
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

  const logoutCustomer = () => {
    localStorage.removeItem(TOKEN_KEYS.customer);
    setActiveCustomer(null);
    showToast('Signed out from Customer Portal.', 'info');
  };

  const submitCustomerPassport = async (_custId, passportDetails, instantVerify = true) => {
    const token = localStorage.getItem(TOKEN_KEYS.customer);
    const data = await apiFetch('/api/customer/verify-passport', {
      method: 'POST',
      token,
      body: { ...passportDetails, instantVerify },
    });
    setActiveCustomer(data.customer);
    showToast(
      data.customer.verificationStatus === 'verified'
        ? 'Verification complete! Select your target country.'
        : 'Verification submitted! Waiting for Admin review.'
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

  const purchaseCustomerCountryPass = async (countryId) => {
    try {
      const token = localStorage.getItem(TOKEN_KEYS.customer);
      const data = await apiFetch('/api/customer/purchase-pass', {
        method: 'POST',
        token,
        body: { countryId },
      });
      setActiveCustomer(data.customer);
      await hydrateFromBackend();
      const chosen = countries.find((c) => c.id === countryId);
      showToast(`₹${CUSTOMER_COUNTRY_PASS_INR} paid (${data.paymentRef})! ${chosen?.name || ''} Visa Agents unlocked for 24h.`);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const expireCustomerCountryPassDemo = async (countryId) => {
    const token = localStorage.getItem(TOKEN_KEYS.customer);
    const data = await apiFetch('/api/customer/expire-pass', {
      method: 'POST',
      token,
      body: { countryId },
    });
    setActiveCustomer(data.customer);
    showToast('24-hour pass expired for testing renewal!', 'info');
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
  const registerAgentAccount = async ({ name, email, phone, password, agency, agentType }) => {
    try {
      const data = await apiFetch('/api/auth/agent/register', {
        method: 'POST',
        body: { name, email, phone, password, agency, agentType },
      });
      localStorage.setItem(TOKEN_KEYS.agent, data.token);
      setActiveAgent(data.agent);
      showToast(`Partner account created for ${data.agent.name}! Submit your 5-part KYC next.`);
      return data.agent;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const loginAgentWithCredentials = async (email, password) => {
    try {
      const data = await apiFetch('/api/auth/agent/login', {
        method: 'POST',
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

  const logoutAgent = () => {
    localStorage.removeItem(TOKEN_KEYS.agent);
    setActiveAgent(null);
    showToast('Signed out from Agent Portal.', 'info');
  };

  const submitAgentKyc = async (payload) => {
    const token = localStorage.getItem(TOKEN_KEYS.agent);
    const data = await apiFetch('/api/agent/kyc', {
      method: 'POST',
      token,
      body: payload,
    });
    setActiveAgent(data.agent);
    await hydrateFromBackend();
    showToast(
      data.agent.verificationStatus === 'verified'
        ? '5-Part KYC verified! Activate your monthly subscription plan next.'
        : '5-Part KYC & Branding submitted! Pending Admin verification.'
    );
    return data.agent;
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
    showToast('Business branding & covered countries updated live!');
    return data.agent;
  };

  const addAgentShowcaseVideo = async (video) => {
    const token = localStorage.getItem(TOKEN_KEYS.agent);
    const data = await apiFetch('/api/agent/showcase-video', {
      method: 'POST',
      token,
      body: video,
    });
    setActiveAgent(data.agent);
    await hydrateFromBackend();
    showToast('Work showcase video published live!');
    return data.agent;
  };

  const deleteAgentShowcaseVideo = async (videoId) => {
    const token = localStorage.getItem(TOKEN_KEYS.agent);
    const data = await apiFetch(`/api/agent/showcase-video/${videoId}`, {
      method: 'DELETE',
      token,
    });
    setActiveAgent(data.agent);
    await hydrateFromBackend();
    showToast('Video removed from showcase.', 'info');
  };

  const addAgentPost = async (post) => {
    const token = localStorage.getItem(TOKEN_KEYS.agent);
    const data = await apiFetch('/api/agent/posts', {
      method: 'POST',
      token,
      body: post,
    });
    setActiveAgent(data.agent);
    await hydrateFromBackend();
    showToast('Post published live on your public specialist page!');
    return data.agent;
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

  const activateAgentSubscription = async () => {
    try {
      const token = localStorage.getItem(TOKEN_KEYS.agent);
      const data = await apiFetch('/api/agent/subscribe', {
        method: 'POST',
        token,
      });
      setActiveAgent(data.agent);
      await hydrateFromBackend();
      showToast(
        `Monthly subscription active (₹${Number(data.agent.subscriptionFeeInr).toLocaleString('en-IN')}/mo)! You are now live.`
      );
      return data.agent;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  // ================= LEADS & WHATSAPP =================
  const initiateWhatsAppConnection = async ({
    customer,
    agent,
    country,
    packageInfo,
    initiator = 'customer',
    isFreeHomeConnect = false,
  }) => {
    const pkgTitle =
      packageInfo?.title ||
      (isFreeHomeConnect
        ? `${agent.agentType.replace('_', ' ').toUpperCase()} Free Inquiry`
        : 'Visa Consultation');
    const pkgPrice = isFreeHomeConnect ? 0 : packageInfo?.price || country?.startingPrice || 0;
    const countryName = country?.name || agent.brandTagline || 'Global';
    const message =
      initiator === 'customer'
        ? `Hello ${agent.name} (${agent.agency}), I saw your verified profile on VISAIGO and want guidance for ${countryName} — ${pkgTitle}.`
        : `Hello ${customer?.name || 'Traveler'}, this is ${agent.name} from ${agent.agency}. Let's discuss your request for ${countryName}.`;

    if (initiator === 'customer') {
      try {
        await apiFetch('/api/leads', {
          method: 'POST',
          body: {
            customerId: customer?.id || 'home-visitor',
            customerName: customer?.name || 'Home Page Visitor',
            customerEmail: customer?.email || 'guest@visaigo.in',
            customerPhone: customer?.phone || 'Direct WhatsApp',
            passportNumber: customer?.passportNumber || '',
            passportVerified: customer?.verificationStatus === 'verified',
            countryId: country?.id || '',
            countryName,
            agentId: agent.id,
            agentName: agent.name,
            agentType: agent.agentType || 'visa',
            packageTitle: pkgTitle,
            packagePrice: pkgPrice,
            passFeePaid: isFreeHomeConnect ? 0 : CUSTOMER_COUNTRY_PASS_INR,
            messagePreview: message,
          },
        });
        hydrateFromBackend();
      } catch {
        // non-blocking lead record
      }
    }

    setWhatsappModal({
      agent,
      customer,
      country: country || { name: countryName },
      packageTitle: pkgTitle,
      message,
      initiator,
    });
  };

  const updateLeadStatus = async (leadId, status) => {
    await apiFetch(`/api/leads/${leadId}/status`, {
      method: 'PATCH',
      body: { status },
    });
    setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status } : l)));
    showToast(`Lead marked as "${status}".`);
  };

  // ================= ADMIN FLOWS =================
  const refreshAdminOverview = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEYS.admin);
    if (!token) return;
    const adm = await apiFetch('/api/admin/overview', { token });
    setAgents(adm.agents || []);
    setCustomers(adm.customers || []);
    setLeads(adm.leads || []);
    setLogs(adm.logs || []);
    if (adm.agentPlans?.length) setAgentPlans(adm.agentPlans);
    if (adm.siteSettings) setSiteSettings(adm.siteSettings);
  }, []);

  const adminUpdateSiteSettings = async (payload) => {
    const token = localStorage.getItem(TOKEN_KEYS.admin);
    const data = await apiFetch('/api/admin/settings', {
      method: 'PUT',
      token,
      body: payload,
    });
    if (data.siteSettings) setSiteSettings(data.siteSettings);
    await refreshAdminOverview();
    showToast('Brand logo, business details & social links updated live!');
    return data.siteSettings;
  };

  const listAdminFtpFiles = async (folder = 'uploads') => {
    const token = localStorage.getItem(TOKEN_KEYS.admin);
    return apiFetch(`/api/admin/ftp-files?folder=${encodeURIComponent(folder)}`, { token });
  };

  const deleteAdminFtpFile = async (url) => {
    const token = localStorage.getItem(TOKEN_KEYS.admin);
    const res = await apiFetch('/api/admin/ftp-files', {
      method: 'DELETE',
      token,
      body: { url },
    });
    showToast('File deleted from Hostinger FTP!', 'info');
    return res;
  };

  const loginAdminWithCredentials = async (email, password) => {
    try {
      const data = await apiFetch('/api/auth/admin/login', {
        method: 'POST',
        body: { email, password },
      });
      localStorage.setItem(TOKEN_KEYS.admin, data.token);
      setActiveAdmin(data.admin);
      await refreshAdminOverview();
      showToast('Signed in to VISAIGO Admin Console.');
      return data.admin;
    } catch (err) {
      showToast(err.message, 'error');
      throw err;
    }
  };

  const logoutAdmin = () => {
    localStorage.removeItem(TOKEN_KEYS.admin);
    setActiveAdmin(null);
    hydrateFromBackend();
    showToast('Signed out from Admin Console.', 'info');
  };

  const adminSetAgentVerification = async (agentId, status) => {
    const token = localStorage.getItem(TOKEN_KEYS.admin);
    const decision = status === 'verified' ? 'approve' : 'reject';
    await apiFetch('/api/admin/verify-agent', {
      method: 'POST',
      token,
      body: { agentId, decision },
    });
    await refreshAdminOverview();
    await hydrateFromBackend();
    showToast(`Agent KYC ${status}.`);
  };

  const adminSetCustomerVerification = async (customerId, status) => {
    const token = localStorage.getItem(TOKEN_KEYS.admin);
    const decision = status === 'verified' ? 'approve' : 'reject';
    await apiFetch('/api/admin/verify-customer', {
      method: 'POST',
      token,
      body: { customerId, decision },
    });
    await refreshAdminOverview();
    showToast(`Customer KYC ${status}.`);
  };

  const adminUpdateAgentPlan = async (agentType, payload) => {
    const token = localStorage.getItem(TOKEN_KEYS.admin);
    const data = await apiFetch(`/api/admin/plans/${agentType}`, {
      method: 'PUT',
      token,
      body: payload,
    });
    setAgentPlans((prev) => prev.map((p) => (p.agentType === agentType ? data.plan : p)));
    await refreshAdminOverview();
    showToast(`${data.plan.displayName} monthly plan updated to ₹${data.plan.monthlyFeeInr.toLocaleString('en-IN')}/mo!`);
  };

  return (
    <DemoContext.Provider
      value={{
        loading,
        countries,
        agentPlans,
        agents,
        customers,
        leads,
        logs,
        siteSettings,
        activeCustomer,
        activeAgent,
        activeAdmin,
        isAdminLoggedIn: Boolean(activeAdmin),
        toast,
        setToast,
        showToast,
        whatsappModal,
        setWhatsappModal,
        uploadFileToServer,
        deleteFileFromFtp,
        hydrateFromBackend,
        // Customer
        registerCustomerAccount,
        loginCustomerWithCredentials,
        logoutCustomer,
        submitCustomerPassport,
        selectCustomerCountry,
        purchaseCustomerCountryPass,
        expireCustomerCountryPassDemo,
        toggleSavedDestination,
        getCountryPassStatus,
        // Agent
        registerAgentAccount,
        loginAgentWithCredentials,
        logoutAgent,
        submitAgentKyc,
        updateAgentBranding,
        addAgentShowcaseVideo,
        deleteAgentShowcaseVideo,
        addAgentPost,
        deleteAgentPost,
        activateAgentSubscription,
        // Leads & WhatsApp
        initiateWhatsAppConnection,
        updateLeadStatus,
        // Admin
        loginAdminWithCredentials,
        logoutAdmin,
        refreshAdminOverview,
        adminSetAgentVerification,
        adminSetCustomerVerification,
        adminUpdateAgentPlan,
        adminUpdateSiteSettings,
        listAdminFtpFiles,
        deleteAdminFtpFile,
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
