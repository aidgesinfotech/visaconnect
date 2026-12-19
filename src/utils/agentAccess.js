/** Agent types customers can browse and open for free (no country pass). */
export const FREE_CUSTOMER_AGENT_TYPES = new Set([
  'student_loan',
  'passport',
  'flight_ticket',
  'legal_advisor',
  'visa_verifier',
]);

export function isFreeCustomerAgent(agent) {
  if (!agent) return false;
  if (agent.customerAccessType === 'free_home' || agent.customerAccessType === 'paid_application') return true;
  return FREE_CUSTOMER_AGENT_TYPES.has(agent.agentType || 'visa');
}

/**
 * Visa country consultants need an active country pass.
 * Student loan, passport, flight, legal advisor, and visa verifier desks are free for customers.
 */
export function canAccessAgentProfile(agent, customer, getCountryPassStatus, nowMs = Date.now()) {
  if (!agent) return { ok: false, countryId: null, reason: 'missing' };
  if (isFreeCustomerAgent(agent)) {
    return {
      ok: true,
      countryId: null,
      reason: agent.agentType === 'visa_verifier' ? 'verifier' : 'free',
    };
  }

  const linked = agent.countries || [];
  if (linked.length) {
    const unlocked = linked.find((id) => getCountryPassStatus(customer, id, nowMs).active);
    if (unlocked) return { ok: true, countryId: unlocked, reason: 'pass' };
    return { ok: false, countryId: linked[0], reason: 'need-country-pass' };
  }

  const passes = customer?.countryPasses || {};
  const activeEntry = Object.entries(passes).find(([, pass]) => (pass?.expiresAt || 0) > nowMs);
  if (activeEntry) return { ok: true, countryId: activeEntry[0], reason: 'any-pass' };
  return { ok: false, countryId: null, reason: 'need-any-pass' };
}

export function agentUnlockPath(access, fallback = '/destinations') {
  if (access?.countryId) return `/customer/country/${access.countryId}`;
  return fallback;
}
