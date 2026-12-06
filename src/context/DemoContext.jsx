import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  COUNTRIES,
  CUSTOMER_COUNTRY_PASS_INR,
  CUSTOMER_PASS_DURATION_MS,
  INITIAL_AGENTS,
  INITIAL_CUSTOMERS,
  INITIAL_LEADS,
  INITIAL_LOGS,
  INITIAL_TRANSACTIONS,
  SUBSCRIPTION_PLANS,
} from '../data/mockData';

const STORAGE_KEY = 'visaigo_demo_state_v2';

const defaultState = {
  countries: COUNTRIES,
  agents: INITIAL_AGENTS,
  customers: INITIAL_CUSTOMERS,
  leads: INITIAL_LEADS,
  logs: INITIAL_LOGS,
  transactions: INITIAL_TRANSACTIONS,
  // Active session pointers (null = logged out for that portal)
  activeCustomerId: null,
  activeAgentId: null,
  isAdminLoggedIn: false,
  unlockedCountries: [],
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

  const registerDemoCustomer = (
    name,
    email,
    phone,
    password = '',
    targetCountryId = null
  ) => {
    const newId = `cust-${Date.now()}`;
    const chosenCountry = targetCountryId
      ? state.countries.find((c) => c.id === targetCountryId) || null
      : null;

    const newCust = {
      id: newId,
      name: (name || 'Rohan Verma').trim(),
      email: (email || 'rohan@example.com').trim(),
      phone: (phone || '+91 98111 22334').trim(),
      password: password || 'Traveler@2026',
      nationality: 'India',
      issuingCountry: 'India',
      passportNumber: `DEMO${Math.floor(100000 + Math.random() * 899999)}`,
      dob: '1997-08-19',
      passportExpiry: '2032-09-15',
      verificationStatus: 'verified',
      uploadedFile: 'Traveler_KYC_Profile.pdf',
      selectedCountryId: chosenCountry?.id || null,
      countryPasses: {},
      savedDestinations: chosenCountry ? [chosenCountry.id] : [],
      submittedAt: '2026-12-06',
    };

    let nextLeads = state.leads;
    if (chosenCountry) {
      const matchedAgent =
        state.agents.find(
          (a) =>
            a.verificationStatus === 'verified' &&
            a.subscriptionStatus === 'active' &&
            a.countries.includes(chosenCountry.id)
        ) ||
        state.agents.find(
          (a) => a.verificationStatus === 'verified' && a.subscriptionStatus === 'active'
        );

      const capturedLead = {
        id: `lead-${Date.now()}`,
        customerId: newId,
        customerName: newCust.name,
        customerEmail: newCust.email,
        customerPhone: newCust.phone,
        passportNumber: newCust.passportNumber,
        passportVerified: true,
        countryId: chosenCountry.id,
        countryName: chosenCountry.name,
        packageTitle: `24h ${chosenCountry.name} Pass (Pending Payment)`,
        packagePrice: chosenCountry.startingPrice,
        passFeePaid: 0,
        agentId: matchedAgent?.id || 'unassigned',
        agentName: matchedAgent?.name || 'Pending Unlock',
        status: 'Registered • Pass Pending',
        createdAt: 'Just now',
        messagePreview: `${newCust.name} registered and selected ${chosenCountry.name}. Awaiting ₹${CUSTOMER_COUNTRY_PASS_INR} pass activation.`,
      };
      nextLeads = [capturedLead, ...state.leads];
    }

    setState((prev) => ({
      ...prev,
      customers: [newCust, ...prev.customers],
      leads: chosenCountry ? [nextLeads[0], ...prev.leads] : prev.leads,
      activeCustomerId: newId,
    }));
    addLog(
      'customer',
      'New Customer Registered',
      chosenCountry
        ? `${newCust.name} (${newCust.phone}) selected ${chosenCountry.name}`
        : `${newCust.name} (${newCust.phone}) — choosing target country`
    );
    showToast(
      chosenCountry
        ? `Welcome ${newCust.name}! Pay ₹${CUSTOMER_COUNTRY_PASS_INR} to unlock verified ${chosenCountry.name} agents.`
        : `Account created for ${newCust.name}! Now select your target country.`
    );
  };

  const selectCustomerCountry = (countryId) => {
    setState((prev) => {
      if (!prev.activeCustomerId) return prev;
      const activeCust = prev.customers.find((c) => c.id === prev.activeCustomerId);
      const chosenCountry = prev.countries.find((c) => c.id === countryId);
      const hasLeadForCountry = prev.leads.some(
        (l) => l.customerId === prev.activeCustomerId && l.countryId === countryId
      );

      let nextLeads = prev.leads;
      if (activeCust && chosenCountry && !hasLeadForCountry) {
        const matchedAgent =
          prev.agents.find(
            (a) =>
              a.verificationStatus === 'verified' &&
              a.subscriptionStatus === 'active' &&
              a.countries.includes(chosenCountry.id)
          ) ||
          prev.agents.find(
            (a) => a.verificationStatus === 'verified' && a.subscriptionStatus === 'active'
          );

        const leadEntry = {
          id: `lead-${Date.now()}`,
          customerId: activeCust.id,
          customerName: activeCust.name,
          customerEmail: activeCust.email,
          customerPhone: activeCust.phone,
          passportNumber: activeCust.passportNumber,
          passportVerified: true,
          countryId: chosenCountry.id,
          countryName: chosenCountry.name,
          packageTitle: `24h ${chosenCountry.name} Pass (Pending Payment)`,
          packagePrice: chosenCountry.startingPrice,
          passFeePaid: 0,
          agentId: matchedAgent?.id || 'unassigned',
          agentName: matchedAgent?.name || 'Pending Unlock',
          status: 'Country Selected • Pass Pending',
          createdAt: 'Just now',
          messagePreview: `${activeCust.name} selected ${chosenCountry.name}. Awaiting ₹${CUSTOMER_COUNTRY_PASS_INR} 24h access unlock.`,
        };
        nextLeads = [leadEntry, ...prev.leads];
      }

      return {
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === prev.activeCustomerId ? { ...c, selectedCountryId: countryId } : c
        ),
        leads: nextLeads,
      };
    });
    const chosen = state.countries.find((c) => c.id === countryId);
    if (chosen) {
      showToast(`Target country set to ${chosen.name}! Unlock verified agents with ₹${CUSTOMER_COUNTRY_PASS_INR}.`);
    }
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
    const planObj = SUBSCRIPTION_PLANS.find((p) => p.id === planId) || SUBSCRIPTION_PLANS[0];
    const agent = state.agents.find((a) => a.id === agentId);
    const txnRef = `AGT-${Math.floor(1000 + Math.random() * 8999)}`;
    const newTxn = {
      id: `txn-${Date.now()}`,
      role: 'agent',
      partyName: agent?.name || 'Agent Partner',
      partyEmail: agent?.email || '',
      partyPhone: agent?.whatsappDisplay || agent?.whatsapp || '',
      item: `${planObj.name} (Monthly Membership)`,
      countryName: (agent?.countries || []).join(', ') || 'Global',
      amountInr: planObj.monthlyPrice,
      status: 'Paid',
      ref: txnRef,
      createdAt: 'Just now',
    };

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
      transactions: [newTxn, ...(prev.transactions || [])],
    }));
    addLog(
      'subscription',
      `Agent Plan Activated (₹${planObj.monthlyPrice.toLocaleString('en-IN')}/mo)`,
      `${agent?.name || 'Agent'} paid ₹${planObj.monthlyPrice.toLocaleString('en-IN')} (${txnRef}) for ${planObj.name}`
    );
    showToast(
      `₹${planObj.monthlyPrice.toLocaleString('en-IN')}/mo Agent Plan activated! You are now a live verified advisor.`
    );
  };

  const updateLeadStatus = (leadId, newStatus) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((l) => (l.id === leadId ? { ...l, status: newStatus } : l)),
    }));
    showToast(`Lead marked as "${newStatus}".`);
  };

  const updateAgentProfile = (agentId, updates) => {
    setState((prev) => ({
      ...prev,
      agents: prev.agents.map((a) => (a.id === agentId ? { ...a, ...updates } : a)),
    }));
    addLog('agent_doc', 'Agent Profile Updated', `Updated live profile & covered countries`);
    showToast('Agent profile & covered countries saved live!');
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
      const existingPass = customer.countryPasses?.[country.id];
      const newLead = {
        id: `lead-${Date.now()}`,
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        passportNumber: customer.passportNumber || 'N/A',
        passportVerified: customer.verificationStatus === 'verified',
        countryId: country.id,
        countryName: country.name,
        packageTitle: pkgTitle,
        packagePrice: pkgPrice,
        passFeePaid: existingPass?.amountPaid || CUSTOMER_COUNTRY_PASS_INR,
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

  const getCountryPassStatus = (customer, countryId, nowMs = Date.now()) => {
    const pass = customer?.countryPasses?.[countryId] || null;
    if (!pass) {
      return { active: false, expired: false, expiresAt: null, remainingMs: 0, pass: null };
    }
    const remainingMs = Math.max(0, (pass.expiresAt || 0) - nowMs);
    const active = remainingMs > 0;
    return {
      active,
      expired: !active,
      expiresAt: pass.expiresAt,
      remainingMs,
      pass,
    };
  };

  const purchaseCustomerCountryPass = (countryId) => {
    const country = state.countries.find((c) => c.id === countryId);
    if (!country) return;

    const currentCustomer =
      state.customers.find((c) => c.id === state.activeCustomerId) || null;
    if (!currentCustomer) {
      showToast('Please register or sign in first to unlock a country.', 'info');
      return;
    }

    const now = Date.now();
    const prevPass = currentCustomer.countryPasses?.[countryId];
    const isRenewal = Boolean(prevPass);
    const payRef = `PASS-${countryId.slice(0, 2).toUpperCase()}-${Math.floor(1000 + Math.random() * 8999)}`;

    const matchedAgent =
      state.agents.find(
        (a) =>
          a.verificationStatus === 'verified' &&
          a.subscriptionStatus === 'active' &&
          a.countries.includes(countryId)
      ) || state.agents.find((a) => a.verificationStatus === 'verified' && a.subscriptionStatus === 'active');

    const passRecord = {
      unlockedAt: now,
      expiresAt: now + CUSTOMER_PASS_DURATION_MS,
      amountPaid: CUSTOMER_COUNTRY_PASS_INR,
      paymentRef: payRef,
      renewals: isRenewal ? (prevPass.renewals || 0) + 1 : 0,
    };

    const newTxn = {
      id: `txn-${now}`,
      role: 'customer',
      partyName: currentCustomer.name,
      partyEmail: currentCustomer.email,
      partyPhone: currentCustomer.phone,
      item: isRenewal
        ? `24h Plan Renewed (${country.name})`
        : `24-Hour Country Unlock Pass (${country.name})`,
      countryName: country.name,
      amountInr: CUSTOMER_COUNTRY_PASS_INR,
      status: 'Paid',
      ref: payRef,
      createdAt: 'Just now',
    };

    const newLead = {
      id: `lead-${now}`,
      customerId: currentCustomer.id,
      customerName: currentCustomer.name,
      customerEmail: currentCustomer.email,
      customerPhone: currentCustomer.phone,
      passportNumber: currentCustomer.passportNumber || 'N/A',
      passportVerified: currentCustomer.verificationStatus === 'verified',
      countryId: country.id,
      countryName: country.name,
      packageTitle: isRenewal
        ? `24h ${country.name} Plan Renewal`
        : `24h ${country.name} Verified Agent Pass`,
      packagePrice: country.startingPrice,
      passFeePaid: CUSTOMER_COUNTRY_PASS_INR,
      agentId: matchedAgent?.id || 'unassigned',
      agentName: matchedAgent?.name || 'Verified Advisor',
      status: isRenewal ? '24h Pass Renewed' : '24h Pass Paid',
      createdAt: 'Just now',
      messagePreview: `${currentCustomer.name} paid ₹${CUSTOMER_COUNTRY_PASS_INR} (${payRef}) to unlock ${country.name} verified agents for 24 hours.`,
    };

    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === currentCustomer.id
          ? {
              ...c,
              selectedCountryId: countryId,
              countryPasses: {
                ...(c.countryPasses || {}),
                [countryId]: passRecord,
              },
            }
          : c
      ),
      transactions: [newTxn, ...(prev.transactions || [])],
      leads: [newLead, ...prev.leads],
    }));

    addLog(
      'access',
      isRenewal ? `24h Pass Renewed (${country.name})` : `24h Country Pass Paid (${country.name})`,
      `${currentCustomer.name} paid ₹${CUSTOMER_COUNTRY_PASS_INR} (${payRef}) — ${country.name} agents unlocked for 24 hours`
    );
    showToast(
      isRenewal
        ? `${country.name} 24-hour pass renewed! Verified agents unlocked again.`
        : `₹${CUSTOMER_COUNTRY_PASS_INR} paid! ${country.name} specialists unlocked for 24 hours.`
    );
  };

  const expireCustomerCountryPassDemo = (countryId) => {
    const country = state.countries.find((c) => c.id === countryId);
    setState((prev) => {
      if (!prev.activeCustomerId) return prev;
      return {
        ...prev,
        customers: prev.customers.map((c) => {
          if (c.id !== prev.activeCustomerId) return c;
          const prevPass = c.countryPasses?.[countryId] || {
            unlockedAt: Date.now() - CUSTOMER_PASS_DURATION_MS,
            amountPaid: CUSTOMER_COUNTRY_PASS_INR,
            paymentRef: 'PASS-DEMO',
            renewals: 0,
          };
          return {
            ...c,
            countryPasses: {
              ...(c.countryPasses || {}),
              [countryId]: {
                ...prevPass,
                expiresAt: Date.now() - 1000,
              },
            },
          };
        }),
      };
    });
    addLog(
      'access',
      `24h Pass Expired (${country?.name || countryId})`,
      '24-hour access window ended — plan renewal required to view agents'
    );
    showToast(
      `24-hour pass for ${country?.name || countryId} has expired. Pay ₹${CUSTOMER_COUNTRY_PASS_INR} to renew!`,
      'info'
    );
  };

  const unlockCountryAccessDemo = (countryId) => {
    purchaseCustomerCountryPass(countryId);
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
  const activeUnlockedCountries = activeCustomer
    ? Object.keys(activeCustomer.countryPasses || {}).filter(
        (cid) => Boolean(activeCustomer.countryPasses[cid]?.expiresAt)
      )
    : [];

  return (
    <DemoContext.Provider
      value={{
        ...state,
        unlockedCountries: activeUnlockedCountries,
        activeCustomer,
        activeAgent,
        toast,
        setToast,
        showToast,
        whatsappModal,
        setWhatsappModal,
        loginCustomer,
        registerDemoCustomer,
        selectCustomerCountry,
        purchaseCustomerCountryPass,
        expireCustomerCountryPassDemo,
        getCountryPassStatus,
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
        updateAgentProfile,
        updateLeadStatus,
        initiateWhatsAppConnection,
        loginAdmin,
        logoutAdmin,
        adminSetAgentVerification,
        adminSetCustomerVerification,
        adminToggleCountryPackagePrice,
        unlockCountryAccessDemo,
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
