import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  COUNTRIES,
  INITIAL_AGENTS,
  INITIAL_CUSTOMERS,
  INITIAL_LEADS,
  INITIAL_LOGS,
} from '../data/mockData';

const STORAGE_KEY = 'visaconnect_demo_state_v1';

const defaultState = {
  countries: COUNTRIES,
  agents: INITIAL_AGENTS,
  customers: INITIAL_CUSTOMERS,
  leads: INITIAL_LEADS,
  logs: INITIAL_LOGS,
  // Active session pointers (null = logged out for that portal)
  activeCustomerId: null,
  activeAgentId: null,
  isAdminLoggedIn: false,
  // Global toast / whatsapp modal state
};

const DemoContext = createContext(null);

export function DemoProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return { ...defaultState, ...parsed };
      }
    } catch {
      // ignore storage errors
    }
    return defaultState;
  });

  const [toast, setToast] = useState(null);
  const [whatsappModal, setWhatsappModal] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3800 ? null : prev));
    }, 4000);
  };

  const addLog = (type, title, detail) => {
    setState((prev) => ({
      ...prev,
      logs: [
        {
          id: `log-${Date.now()}`,
          type,
          title,
          detail,
          time: 'Just now',
        },
        ...prev.logs,
      ],
    }));
  };

  // --- Customer Actions ---
  const loginCustomer = (customerId, skipToVerified = false) => {
    setState((prev) => ({
      ...prev,
      activeCustomerId: customerId,
      customers: skipToVerified
        ? prev.customers.map((c) =>
            c.id === customerId
              ? {
                  ...c,
                  verificationStatus: 'verified',
                  uploadedFile: c.uploadedFile || 'Demo_Biometric_Passport.pdf',
                  submittedAt: c.submittedAt || '2026-12-03',
                }
              : c
          )
        : prev.customers,
    }));
    showToast(
      skipToVerified
        ? 'Signed in with verified demo passport!'
        : 'Demo customer signed in. Complete passport verification next.'
    );
  };

  const registerDemoCustomer = (name, email, phone) => {
    const newId = `cust-${Date.now()}`;
    const newCust = {
      id: newId,
      name: name || 'Rohan Verma',
      email: email || 'rohan.verma@visaconnect.demo',
      phone: phone || '+91 98111 22334',
      nationality: 'India',
      issuingCountry: 'India',
      passportNumber: `DEMO${Math.floor(100000 + Math.random() * 899999)}`,
      dob: '1997-08-19',
      passportExpiry: '2032-09-15',
      verificationStatus: 'not_submitted',
      uploadedFile: null,
      savedDestinations: ['canada'],
      submittedAt: null,
    };
    setState((prev) => ({
      ...prev,
      customers: [newCust, ...prev.customers],
      activeCustomerId: newId,
    }));
    addLog('customer', 'New Demo Customer Registered', `${newCust.name} created a traveler account`);
    showToast(`Welcome, ${newCust.name}! Proceed to passport verification.`);
  };

  const logoutCustomer = () => {
    setState((prev) => ({ ...prev, activeCustomerId: null }));
    showToast('Signed out from Customer Portal.', 'info');
  };

  const submitCustomerPassport = (customerId, passportDetails, instantVerify = true) => {
    const newStatus = instantVerify ? 'verified' : 'pending';
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? {
              ...c,
              ...passportDetails,
              verificationStatus: newStatus,
              submittedAt: '2026-12-03',
            }
          : c
      ),
    }));
    const target = state.customers.find((c) => c.id === customerId);
    addLog(
      'passport',
      instantVerify ? 'Passport Auto-Verified (Demo)' : 'Passport Submitted for Review',
      `${passportDetails.name || target?.name || 'Traveler'} (${passportDetails.passportNumber})`
    );
    showToast(
      instantVerify
        ? 'Passport verified! Country details & specialists unlocked.'
        : 'Passport uploaded! Waiting for Admin approval.'
    );
  };

  const toggleSavedDestination = (countryId) => {
    if (!state.activeCustomerId) return;
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => {
        if (c.id !== prev.activeCustomerId) return c;
        const exists = c.savedDestinations.includes(countryId);
        return {
          ...c,
          savedDestinations: exists
            ? c.savedDestinations.filter((id) => id !== countryId)
            : [...c.savedDestinations, countryId],
        };
      }),
    }));
  };

  const updateCustomerProfile = (customerId, updates) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) => (c.id === customerId ? { ...c, ...updates } : c)),
    }));
    showToast('Customer profile updated.');
  };

  // --- Agent Actions ---
  const loginAgent = (agentId) => {
    setState((prev) => ({ ...prev, activeAgentId: agentId }));
    const found = state.agents.find((a) => a.id === agentId);
    showToast(`Signed in as ${found?.name || 'Agent'}.`);
  };

  const createNewDemoAgent = ({ name, email, agency, whatsapp, countries, startAtStage }) => {
    const id = `agent-${Date.now()}`;
    const isVerified = startAtStage === 'active';
    const newAgent = {
      id,
      name: name || 'Priya Nair',
      email: email || 'priya@globalvisahub.demo',
      agency: agency || 'GlobalVisa Hub Advisory',
      avatar: '/images/agent-1.jpg',
      whatsapp: whatsapp || '+919820011223',
      whatsappDisplay: whatsapp || '+91 98200 11223',
      countries: countries?.length ? countries : ['canada', 'united-kingdom', 'germany'],
      experienceYears: 6,
      languages: ['English', 'Hindi'],
      licenseNumber: `VC-LIC-${Math.floor(10000 + Math.random() * 89999)}`,
      verificationStatus: isVerified ? 'verified' : 'not_submitted',
      subscriptionPlan: isVerified ? 'growth-pro' : null,
      subscriptionStatus: isVerified ? 'active' : 'inactive',
      rating: 4.9,
      clientsHelped: isVerified ? 140 : 0,
      bio: 'Licensed immigration consultant dedicated to transparent visa strategies and fast client communication.',
      documents: isVerified
        ? [
            { name: 'Immigration_Advisory_License.pdf', type: 'Immigration License', size: '1.3 MB', uploadedAt: '2026-12-03' },
            { name: 'Agency_Incorporation_Doc.pdf', type: 'Business Registration', size: '840 KB', uploadedAt: '2026-12-03' },
          ]
        : [],
    };
    setState((prev) => ({
      ...prev,
      agents: [newAgent, ...prev.agents],
      activeAgentId: id,
    }));
    addLog('agent_doc', 'New Agent Registered', `${newAgent.name} (${newAgent.agency})`);
    showToast(`Agent account ready for ${newAgent.name}!`);
    return id;
  };

  const logoutAgent = () => {
    setState((prev) => ({ ...prev, activeAgentId: null }));
    showToast('Signed out from Agent Portal.', 'info');
  };

  const submitAgentDocuments = (agentId, { licenseNumber, agency, whatsapp, countries, documents }, instantVerify = false) => {
    const newStatus = instantVerify ? 'verified' : 'pending';
    setState((prev) => ({
      ...prev,
      agents: prev.agents.map((a) =>
        a.id === agentId
          ? {
              ...a,
              licenseNumber: licenseNumber || a.licenseNumber,
              agency: agency || a.agency,
              whatsapp: whatsapp || a.whatsapp,
              whatsappDisplay: whatsapp || a.whatsappDisplay,
              countries: countries?.length ? countries : a.countries,
              documents: documents?.length ? documents : a.documents,
              verificationStatus: newStatus,
            }
          : a
      ),
    }));
    const agent = state.agents.find((a) => a.id === agentId);
    addLog(
      'agent_doc',
      instantVerify ? 'Agent Documents Verified (Demo)' : 'Agent Documents Uploaded',
      `${agent?.name || 'Agent'} uploaded verification documents (${licenseNumber})`
    );
    showToast(
      instantVerify
        ? 'Agent documents verified! Choose your subscription plan next.'
        : 'Documents submitted! Admin can approve or use Demo Instant Verify.'
    );
  };

  const verifyAgentDemo = (agentId) => {
    setState((prev) => ({
      ...prev,
      agents: prev.agents.map((a) =>
        a.id === agentId ? { ...a, verificationStatus: 'verified' } : a
      ),
    }));
    const agent = state.agents.find((a) => a.id === agentId);
    addLog('agent_verify', 'Agent Verified', `${agent?.name || 'Agent'} passed KYC & license check`);
    showToast('Agent verified! Now select a subscription plan to unlock client leads.');
  };

  const activateAgentSubscription = (agentId, planId) => {
    setState((prev) => ({
      ...prev,
      agents: prev.agents.map((a) =>
        a.id === agentId
          ? {
              ...a,
              subscriptionPlan: planId,
              subscriptionStatus: 'active',
            }
          : a
      ),
    }));
    const agent = state.agents.find((a) => a.id === agentId);
    addLog('subscription', 'Agent Subscribed', `${agent?.name || 'Agent'} activated ${planId} plan`);
    showToast('Subscription activated! Client leads & WhatsApp connect unlocked.');
  };

  const updateLeadStatus = (leadId, newStatus) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l)),
    }));
    showToast(`Lead marked as "${newStatus}".`);
  };

  // --- WhatsApp Connection (Customer -> Agent or Agent -> Client) ---
  const initiateWhatsAppConnection = ({
    customer,
    agent,
    country,
    packageInfo,
    initiator = 'customer',
  }) => {
    const pkgTitle = packageInfo?.title || 'General Visa Consultation';
    const pkgPrice = packageInfo?.price || country?.startingPrice || 249;
    const message =
      initiator === 'customer'
        ? `Hello ${agent.name}, my name is ${customer?.name || 'Alex Morgan'} (Passport Verified ✅ on VisaConnect). I'm interested in ${country.name} — ${pkgTitle} ($${pkgPrice}). Let's discuss my visa application!`
        : `Hello ${customer?.name || 'Traveler'}, this is ${agent.name} from ${agent.agency} (Verified VisaConnect Partner). I received your request for ${country?.name || 'Visa'} — ${pkgTitle}. When is a good time to chat?`;

    // Record lead if customer initiated
    if (initiator === 'customer' && customer) {
      const newLead = {
        id: `lead-${Date.now()}`,
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        passportVerified: customer.verificationStatus === 'verified',
        countryId: country.id,
        countryName: country.name,
        packageTitle: pkgTitle,
        packagePrice: pkgPrice,
        agentId: agent.id,
        agentName: agent.name,
        status: 'Connected via WhatsApp',
        createdAt: 'Just now',
        messagePreview: message,
      };
      setState((prev) => ({
        ...prev,
        leads: [newLead, ...prev.leads],
      }));
      addLog(
        'whatsapp',
        'WhatsApp Connection Initiated',
        `${customer.name} connected with ${agent.name} for ${country.name} (${pkgTitle})`
      );
    }

    setWhatsappModal({
      agent,
      customer,
      country,
      packageTitle: pkgTitle,
      message,
      initiator,
    });
  };

  // --- Admin Actions ---
  const loginAdmin = () => {
    setState((prev) => ({ ...prev, isAdminLoggedIn: true }));
    showToast('Signed in to VisaConnect Admin Console.');
  };

  const logoutAdmin = () => {
    setState((prev) => ({ ...prev, isAdminLoggedIn: false }));
    showToast('Signed out from Admin Console.', 'info');
  };

  const adminSetAgentVerification = (agentId, status) => {
    setState((prev) => ({
      ...prev,
      agents: prev.agents.map((a) => (a.id === agentId ? { ...a, verificationStatus: status } : a)),
    }));
    const agent = state.agents.find((a) => a.id === agentId);
    addLog('admin', `Agent ${status === 'verified' ? 'Approved' : 'Rejected'}`, `Admin updated ${agent?.name} to ${status}`);
    showToast(`Agent ${agent?.name} marked as ${status}.`);
  };

  const adminSetCustomerVerification = (customerId, status) => {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, verificationStatus: status } : c
      ),
    }));
    const cust = state.customers.find((c) => c.id === customerId);
    addLog('admin', `Customer Passport ${status}`, `Admin set ${cust?.name}'s passport to ${status}`);
    showToast(`Customer ${cust?.name} marked as ${status}.`);
  };

  const adminToggleCountryPackagePrice = (countryId, newPrice) => {
    setState((prev) => ({
      ...prev,
      countries: prev.countries.map((c) =>
        c.id === countryId ? { ...c, startingPrice: Number(newPrice) || c.startingPrice } : c
      ),
    }));
    showToast('Destination starting fee updated.');
  };

  const resetDemo = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(defaultState);
    setWhatsappModal(null);
    showToast('All demo data reset to fresh default state!', 'info');
  };

  const activeCustomer =
    state.customers.find((c) => c.id === state.activeCustomerId) || null;
  const activeAgent = state.agents.find((a) => a.id === state.activeAgentId) || null;

  return (
    <DemoContext.Provider
      value={{
        ...state,
        activeCustomer,
        activeAgent,
        toast,
        setToast,
        showToast,
        whatsappModal,
        setWhatsappModal,
        loginCustomer,
        registerDemoCustomer,
        logoutCustomer,
        submitCustomerPassport,
        toggleSavedDestination,
        updateCustomerProfile,
        loginAgent,
        createNewDemoAgent,
        logoutAgent,
        submitAgentDocuments,
        verifyAgentDemo,
        activateAgentSubscription,
        updateLeadStatus,
        initiateWhatsAppConnection,
        loginAdmin,
        logoutAdmin,
        adminSetAgentVerification,
        adminSetCustomerVerification,
        adminToggleCountryPackagePrice,
        resetDemo,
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
