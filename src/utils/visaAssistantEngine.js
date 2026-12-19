export const PROMPT_CATEGORIES = [
  {
    id: 'Platform',
    label: 'How VISAIGO works',
    prompts: [
      'How does VISAIGO work?',
      'How do I unlock agents for a country?',
      'Does VISAIGO provide visas?',
      'How do I verify my passport & start chat?',
      'What happens after I pay the country pass?',
    ],
  },
  {
    id: 'Destinations',
    label: 'Destinations',
    prompts: [
      'How do I choose a destination on VISAIGO?',
      'Compare Canada vs UK vs Germany on the platform',
      'What do I get after unlocking a country?',
      'Are agents verified on VISAIGO?',
    ],
  },
  {
    id: 'Account',
    label: 'Account & pass',
    prompts: [
      'How can an agent register on VISAIGO?',
      'What is the country pass used for?',
      'Is chat available without a country pass?',
      'Where do I manage my unlocked countries?',
    ],
  },
];

export const ALL_DEFAULT_PROMPTS = PROMPT_CATEGORIES.flatMap((c) => c.prompts);

export function generateVisaAnswer(rawQuestion, countries = []) {
  const reply = buildLocalVisaAnswer(rawQuestion, countries);
  return { ...reply, confidence: reply.confidence || 'high' };
}

function buildLocalVisaAnswer(rawQuestion, countries = []) {
  const q = rawQuestion.trim().toLowerCase();
  const isHindiMood =
    /kitn|kais|kya|chahi|batao|btana|karu|milega|paisa|kharcha|lagta|kab|kaun|bhai|yaar|madad/.test(
      q
    );

  if (/^(hi|hello|hey|namaste|salam|hii+|hola|good morning|good evening)\b/.test(q)) {
    return {
      text: isHindiMood
        ? 'Namaste! Main VISAIGO assistant hoon. Hum visa provide nahi karte — aap country select karke pass pay karo, phir trusted verified agents se in-app chat kar sakte ho.'
        : 'Hello! I’m the VISAIGO assistant. We don’t sell visas — select a country, pay the country pass, and connect with trusted verified agents inside the app.',
      highlights: [
        'Marketplace for verified agents',
        'Country pass unlocks that destination’s agents',
        'Chat stays inside VISAIGO',
      ],
      followUps: [
        'How does VISAIGO work?',
        'How do I unlock agents for a country?',
        'Does VISAIGO provide visas?',
      ],
    };
  }

  if (q.includes('provide visa') || q.includes('issue visa') || q.includes('visa fee') || q.includes('embassy fee') || q.includes('consultation package') || q.includes('package price') || q.includes('kitni fee') || q.includes('kitna paisa visa')) {
    return {
      text: 'VISAIGO does not provide visas and does not list visa/embassy fees or agent consultation prices in our information.\n\nOur flow is simple:\n1. Select a country\n2. Pay the country pass (platform fee)\n3. Unlock trusted, verified agents for that country\n4. Chat with them in-app while the pass is active\n\nAny visa fees or service quotes come from the agent you choose — not from VISAIGO.',
      highlights: [
        'No visa selling on VISAIGO',
        'Pass fee unlocks agents only',
        'Ask agents directly after unlock',
      ],
      portalLink: { to: '/destinations', label: 'Select a country →' },
      followUps: [
        'How do I unlock agents for a country?',
        'What happens after I pay the country pass?',
        'Are agents verified on VISAIGO?',
      ],
    };
  }

  if (
    q.includes('how does visaigo')
    || q.includes('how visaigo')
    || q.includes('platform')
    || q.includes('kaise kaam')
    || q.includes('how it works')
  ) {
    return {
      text: 'VISAIGO is an agent marketplace:\n1. Create your customer account\n2. Verify your passport (optional but recommended)\n3. Select a destination country\n4. Pay the country pass to unlock that country’s trusted verified agents\n5. Open agent profiles and chat inside VISAIGO while the pass is active\n\nWe are not a visa provider and we don’t publish visa fees.',
      highlights: [
        'Select country → pay pass → meet agents',
        'Independent verified partners',
        'In-app chat only after unlock',
      ],
      portalLink: { to: '/#how-it-works', label: 'See how it works →' },
      followUps: [
        'How do I unlock agents for a country?',
        'Does VISAIGO provide visas?',
        'Where do I manage my unlocked countries?',
      ],
    };
  }

  if (q.includes('provide') && q.includes('visa')) {
    return {
      text: 'No — VISAIGO does not provide or process visas. We connect customers with trusted verified agents after you select a country and pay the platform country pass.',
      highlights: ['Marketplace only', 'Agents are independent', 'Pass unlocks chat access'],
      portalLink: { to: '/destinations', label: 'Browse destinations →' },
      followUps: ['How do I unlock agents for a country?', 'Are agents verified on VISAIGO?'],
    };
  }

  if (
    q.includes('unlock')
    || q.includes('country pass')
    || q.includes('pay')
    || q.includes('amount')
    || q.includes('pass')
  ) {
    return {
      text: 'To meet agents for a destination:\n1. Open Destinations (or Customer dashboard)\n2. Select your country\n3. Pay the country pass for that country\n4. You’ll see trusted verified agents listed for that destination and can chat in-app while the pass is active\n\nThe pass is a platform access fee — not a visa fee.',
      highlights: [
        'One country unlock at a time per pass purchase',
        'Agents appear only after payment',
        'Pass expires automatically and can be renewed',
      ],
      portalLink: { to: '/customer', label: 'Open customer dashboard →' },
      followUps: [
        'What happens after I pay the country pass?',
        'Is chat available without a country pass?',
        'How do I verify my passport & start chat?',
      ],
    };
  }

  if (
    q.includes('passport verify')
    || q.includes('verify my passport')
    || q.includes('chat')
    || q.includes('specialist')
    || q.includes('agent')
  ) {
    return {
      text: 'Connecting with verified agents:\n1. Sign in to the Customer Portal\n2. Verify your passport for a Verified Traveler badge\n3. Select a country and pay the country pass\n4. Browse unlocked agent profiles and tap Open chat\n\nVISAIGO does not share agent phone/WhatsApp in public info — chat stays inside the app after unlock.',
      highlights: [
        'Verified Traveler badge helps agents trust you',
        'Agents unlock only after country pass',
        'Messaging stays on VISAIGO',
      ],
      portalLink: { to: '/customer', label: 'Go to Customer Portal →' },
      followUps: [
        'How do I unlock agents for a country?',
        'Are agents verified on VISAIGO?',
        'Does VISAIGO provide visas?',
      ],
    };
  }

  if (q.includes('agent register') || q.includes('join as agent') || q.includes('partner') || q.includes('kyc') || q.includes('subscription')) {
    return {
      text: 'Agents join VISAIGO through Partner onboarding:\n1. Open the agent registration flow\n2. Submit license / KYC documents\n3. Activate the relevant agent membership plan\n4. Get matched with customers who unlock your country with a pass\n\nCustomers never see agent contact details until they unlock and chat in-app.',
      highlights: [
        'KYC-verified partners only',
        'Country-matched customer chats',
        'No public agent phone listings',
      ],
      portalLink: { to: '/join-as-agent', label: 'Join as an agent →' },
      followUps: ['How does VISAIGO work?', 'Are agents verified on VISAIGO?'],
    };
  }

  if (q.includes('verified') || q.includes('trusted') || q.includes('safe')) {
    return {
      text: 'Agents on VISAIGO go through partner verification before they appear for unlocked customers. After you select a country and pay the pass, you only see trusted verified agents for that destination — then you choose who to chat with.',
      highlights: ['Verified partner profiles', 'Unlock-first access', 'You choose which agent to message'],
      followUps: ['How do I unlock agents for a country?', 'How does VISAIGO work?'],
    };
  }

  if (q.includes('compare') || q.includes('vs') || q.includes('best country') || q.includes('choose a destination')) {
    const names = (countries || []).slice(0, 6).map((c) => c.name).filter(Boolean);
    return {
      text: `On VISAIGO, destinations are entry points to agents — not visa packages.\n\nPick the country you need support for${names.length ? ` (for example ${names.join(', ')})` : ''}, pay the country pass, and unlock trusted verified agents for that country. Compare agent profiles after unlock, then chat in-app.`,
      highlights: [
        'Choose country by your goal',
        'Pay pass to unlock agents',
        'No visa fee lists on VISAIGO',
      ],
      portalLink: { to: '/destinations', label: 'Browse destinations →' },
      followUps: [
        'How do I unlock agents for a country?',
        'What happens after I pay the country pass?',
      ],
    };
  }

  const matchedCountry = (countries || []).find(
    (c) =>
      q.includes(String(c.name || '').toLowerCase())
      || q.includes(String(c.city || '').toLowerCase())
      || (c.id === 'united-kingdom' && (q.includes('uk') || q.includes('britain')))
      || (c.id === 'united-states' && (q.includes('usa') || q.includes('america')))
      || (c.id === 'uae' && q.includes('dubai'))
  );

  if (matchedCountry) {
    return {
      text: `${matchedCountry.name} on VISAIGO:\n\nSelect ${matchedCountry.name}, pay the country pass, and unlock trusted verified agents who cover this destination. Chat with them inside VISAIGO while your pass is active.\n\nWe don’t publish visa fees or agent contact details in public information.`,
      highlights: [
        'Country select → pay → agents',
        'Verified partners only after unlock',
        'In-app chat',
      ],
      countryId: matchedCountry.id,
      countryName: matchedCountry.name,
      portalLink: { to: `/customer/country/${matchedCountry.id}`, label: `Open ${matchedCountry.name} →` },
      followUps: [
        'How do I unlock agents for a country?',
        'Does VISAIGO provide visas?',
      ],
    };
  }

  if (
    q.includes('bank')
    || q.includes('fund')
    || q.includes('ielts')
    || q.includes('sop')
    || q.includes('document')
    || q.includes('requirement')
    || q.includes('tourist')
    || q.includes('student')
    || q.includes('work')
    || q.includes('pr')
  ) {
    return {
      text: 'VISAIGO doesn’t publish visa fees, document amounts, or filing rules as product information.\n\nSelect your country, pay the country pass, and ask a trusted verified agent in chat — they’ll guide you based on your case.',
      confidence: 'low',
      highlights: [
        'Ask agents after unlock',
        'No public visa fee lists',
        'Platform = connect with agents',
      ],
      portalLink: { to: '/destinations', label: 'Select a country →' },
      followUps: [
        'How do I unlock agents for a country?',
        'How does VISAIGO work?',
      ],
    };
  }

  return {
    confidence: 'low',
    text: `VISAIGO can help with "${rawQuestion.trim()}" by connecting you to the right agents:\n\n1. Select a country\n2. Pay the country pass\n3. Unlock trusted verified agents\n4. Chat in-app\n\nWe don’t provide visas or list visa fees publicly.`,
    highlights: [
      'Marketplace for verified agents',
      'Country pass unlocks access',
      'Guidance happens in agent chat',
    ],
    portalLink: { to: '/destinations', label: 'Select a country →' },
    followUps: [
      'How does VISAIGO work?',
      'How do I unlock agents for a country?',
      'Does VISAIGO provide visas?',
    ],
  };
}
