export const PROMPT_CATEGORIES = [
  {
    id: 'Student',
    label: 'Student Visas',
    prompts: [
      'How do I plan a Canada SDS student visa?',
      'What IELTS / PTE score is needed for UK & Australia?',
      'How much Blocked Account is required for Germany student visa?',
      'Can I get a student visa with a 2-year study gap?',
      'How to write a strong Statement of Purpose (SOP)?',
      'What is an I-20 and SEVIS fee for USA F-1 visa?',
    ],
  },
  {
    id: 'Work',
    label: 'Work & PR',
    prompts: [
      'How does Germany Opportunity Card (Chancenkarte) work?',
      'How to get a UK Skilled Worker visa & CoS?',
      'How are Canada Express Entry CRS points calculated?',
      'What are the requirements for Dubai 10-Year Golden Visa?',
      'Tell me about Australia Subclass 189 & 190 PR',
      'What is Singapore COMPASS Employment Pass?',
    ],
  },
  {
    id: 'Docs',
    label: 'Docs & Funds',
    prompts: [
      'How much bank balance & ITR is needed for tourist visa?',
      'What is the UK 28-day consecutive funds rule?',
      'What documents are mandatory for Schengen visa?',
      'How long should my passport be valid before applying?',
      'Can my parents or relative sponsor my visa?',
      'What is PCC and medical clearance for PR?',
    ],
  },
  {
    id: 'Refusal',
    label: 'Refusal & Tips',
    prompts: [
      'Why do tourist visas get rejected & how to avoid refusal?',
      'How to overcome USA B1/B2 or F-1 214(b) refusal?',
      'Does a previous visa rejection affect future applications?',
      'How early should I apply before my travel date?',
    ],
  },
  {
    id: 'Platform',
    label: 'VISAIGO Help',
    prompts: [
      'How do I verify my passport & talk to a specialist on WhatsApp?',
      'How can an agent register, verify KYC, and buy a subscription?',
      'Compare Canada vs UK vs Germany for Indian students',
      'What is 24-hour Country Access & consultation pricing?',
    ],
  },
];

export const ALL_DEFAULT_PROMPTS = PROMPT_CATEGORIES.flatMap((c) => c.prompts);

export function generateVisaAnswer(rawQuestion, countries = []) {
  const q = rawQuestion.trim().toLowerCase();
  const isHindiMood =
    /kitn|kais|kya|chahi|batao|btana|karu|milega|paisa|kharcha|lagta|kab|kaun|bhai|yaar|madad/.test(
      q
    );

  // 1. Greetings
  if (/^(hi|hello|hey|namaste|salam|hii+|hola|good morning|good evening)\b/.test(q)) {
    return {
      text: isHindiMood
        ? 'Namaste! Main VISAIGO AI Immigration Assistant hoon. Aap kisi bhi country (Canada, UK, Australia, Germany, USA, Dubai, Schengen) ke Student, Work, PR ya Tourist visa, fees, documents, ya IELTS ke baare me pooch sakte hain!'
        : 'Hello! I’m your VISAIGO AI Immigration Assistant. Ask me anything about Tourist, Student, Work, or PR visas across 12 countries—including fees, bank funds, IELTS scores, SOP tips, gap cases, or connecting with a specialist on WhatsApp.',
      highlights: [
        '12 supported countries with real checklists',
        'Student, Work Permit, PR & Golden Visa guidance',
        'Tap any quick prompt below to explore',
      ],
      followUps: [
        'Compare Canada vs UK vs Germany for Indian students',
        'How much bank balance & ITR is needed for tourist visa?',
        'How do I verify my passport & talk to a specialist on WhatsApp?',
      ],
    };
  }

  // 2. Country comparison
  if (q.includes('compare') || q.includes('vs') || q.includes('best country')) {
    return {
      text: 'Here is a crisp comparison of top destinations:\n\n• 🇨🇦 Canada: Best for PR pathways (PGWP up to 3 yrs + Express Entry). Avg study processing: 6–10 weeks.\n• 🇬🇧 United Kingdom: Fast 3–6 week visa, 1-year Master’s degrees, 2-year Graduate Route post-study.\n• 🇩🇪 Germany: Low/zero public university tuition + 12-month Opportunity Card (Chancenkarte) for job seekers.\n• 🇦🇺 Australia: High post-study work rights (2–4 yrs) and Subclass 189/190 points-based PR.',
      highlights: [
        'Fastest turnaround: UAE (5–14 days) & UK (3–6 weeks)',
        'Lowest tuition: Germany public universities (€11,904 blocked account)',
        'Strongest PR track: Canada & Australia',
      ],
      countryId: 'canada',
      countryName: 'Canada',
      followUps: [
        'How do I plan a Canada SDS student visa?',
        'How does Germany Opportunity Card (Chancenkarte) work?',
        'Tell me about Australia Subclass 189 & 190 PR',
      ],
    };
  }

  // 3. Agent / Subscription / Platform flows
  if (
    q.includes('agent') &&
    (q.includes('register') || q.includes('kyc') || q.includes('subscription') || q.includes('banu') || q.includes('join'))
  ) {
    return {
      text: 'Advisors can join VISAIGO via our Partner portal URL:\n1. Open your Partner onboarding URL directly.\n2. Upload your regulatory license (RCIC, MARA, OISC, etc.), company registration, and Gov ID.\n3. Pass KYC verification.\n4. Activate the mandatory ₹5,000/month Verified Agent Plan to receive country-matched 24h-pass client leads on WhatsApp.',
      highlights: [
        '100% country-matched client leads',
        'Mandatory ₹5,000/mo Partner Plan',
        'Direct WhatsApp CRM handoffs',
      ],
      followUps: [
        'How do I verify my passport & talk to a specialist on WhatsApp?',
        'What is 24-hour Country Access & consultation pricing?',
      ],
    };
  }

  // 4. Customer Passport / WhatsApp Connect / Pricing
  if (
    q.includes('whatsapp') ||
    q.includes('passport verify') ||
    q.includes('verify my passport') ||
    q.includes('country access') ||
    q.includes('499')
  ) {
    return {
      text: 'Connecting with a verified country specialist takes under 2 minutes:\n1. Sign in to the Customer Portal (or use 1-click Demo Login).\n2. Upload your passport bio-page (or click Load Demo Passport) to unlock your Verified Traveler badge.\n3. Open your destination page, review packages, or activate 24-hour Country Access (₹499 demo pass).\n4. Tap "Connect with Agent on WhatsApp" — your verified status & package details pre-fill automatically!',
      highlights: [
        'Zero-leakage pre-verified inquiry format',
        'Instant simulated + real wa.me WhatsApp launch',
        'Packages start from $189 across 12 countries',
      ],
      portalLink: { to: '/customer', label: 'Open Customer Portal →' },
      followUps: [
        'How long should my passport be valid before applying?',
        'How do I plan a Canada SDS student visa?',
      ],
    };
  }

  // 5. Study Gap / Refusal / 214(b) / Rejection
  if (
    q.includes('gap') ||
    q.includes('refusal') ||
    q.includes('reject') ||
    q.includes('214(b)') ||
    q.includes('214b') ||
    q.includes('denied')
  ) {
    return {
      text: 'Study gaps and past visa refusals can be overcome with strong documentation:\n• Study Gap: Account for every month after your last degree with genuine work experience letters, salary slips, internships, or skill certifications, clearly explained in your SOP.\n• 214(b) / Refusal Fix: Order GCMS notes (for Canada) or review refusal grounds—usually weak home-country ties, unclear funding source, or mismatched course choice. Never hide prior refusals on new forms.',
      highlights: [
        'Always declare previous refusals honestly',
        'Attach verifiable tax returns & employment proof',
        'Rework SOP / Cover Letter with a licensed specialist',
      ],
      countryId: 'canada',
      countryName: 'Canada',
      followUps: [
        'How to write a strong Statement of Purpose (SOP)?',
        'How much bank balance & ITR is needed for tourist visa?',
      ],
    };
  }

  // 6. SOP / Statement of Purpose
  if (q.includes('sop') || q.includes('statement of purpose') || q.includes('cover letter')) {
    return {
      text: 'A winning Statement of Purpose (SOP) / Visa Cover Letter follows 5 crisp sections:\n1. Introduction & exact program/travel purpose\n2. Academic & career progression (why this course/role now)\n3. Why this specific university/country over home options\n4. Clear financial breakdown (tuition + living coverage)\n5. Post-study career roadmap & strong ties back home.',
      highlights: [
        'Keep length crisp: 800–1,100 words (1.5–2 pages)',
        'Avoid generic templates—cite exact modules & career ROI',
        'VISAIGO advisors review & polish your SOP 1-on-1',
      ],
      followUps: [
        'Can I get a student visa with a 2-year study gap?',
        'What IELTS / PTE score is needed for UK & Australia?',
      ],
    };
  }

  // 7. IELTS / PTE / English Language
  if (q.includes('ielts') || q.includes('pte') || q.includes('toefl') || q.includes('english')) {
    return {
      text: 'Typical minimum English test benchmarks:\n• 🇨🇦 Canada Study (SDS): IELTS Academic 6.0 overall (no band < 6.0) or PTE Core/Academic equivalent.\n• 🇬🇧 UK Student / Skilled Worker: IELTS UKVI 6.0–6.5 for degrees (B1/B2 CEFR for Skilled Worker).\n• 🇦🇺 Australia Subclass 500: IELTS 6.0 overall (5.5+ with ELICOS).\n• Note: Medium of Instruction (MOI) waivers exist for some UK/German programs.',
      highlights: [
        'Always check if UKVI-approved IELTS is required',
        'Scorecards are valid for 2 years from test date',
      ],
      countryId: 'united-kingdom',
      countryName: 'United Kingdom',
      followUps: [
        'What is the UK 28-day consecutive funds rule?',
        'How do I plan a Canada SDS student visa?',
      ],
    };
  }

  // 8. Funds / Bank Balance / 28-day rule / Blocked Account / Sponsor / ITR
  if (
    q.includes('bank') ||
    q.includes('fund') ||
    q.includes('28-day') ||
    q.includes('28 day') ||
    q.includes('blocked account') ||
    q.includes('sponsor') ||
    q.includes('itr') ||
    q.includes('financial')
  ) {
    return {
      text: 'Financial proof rules vary by country:\n• 🇩🇪 Germany Student / Chancenkarte: Blocked Account (Sperrkonto) with €11,904/year (~€992/month) via Expatrio or Coracle.\n• 🇬🇧 UK 28-Day Rule: Tuition balance + living funds (£1,483/mo London or £1,136/mo outside) must sit untouched in your/parent’s account for 28 consecutive days before applying.\n• 🇨🇦 Canada: First-year tuition paid + CAD $20,635 GIC / liquid funds.\n• ✈️ Tourist / Schengen: 6-month stamped bank statements + 3 yrs ITR showing stable income (avoid sudden large cash deposits).',
      highlights: [
        'Avoid unexplained lump-sum deposits right before filing',
        'Parents can sponsor with Affidavit of Support + ITR + ID',
      ],
      countryId: 'germany',
      countryName: 'Germany',
      followUps: [
        'How does Germany Opportunity Card (Chancenkarte) work?',
        'What documents are mandatory for Schengen visa?',
      ],
    };
  }

  // 9. Passport Validity / PCC / Medical
  if (q.includes('passport') || q.includes('pcc') || q.includes('medical') || q.includes('valid')) {
    return {
      text: 'Standard travel & clearance document rules:\n• Passport Validity: Must be valid at least 6 months beyond your planned return date (or full course duration where advised) with at least 2 blank pages.\n• Police Clearance (PCC): Required for PR/Residency & most long-stay work visas from every country lived in for 6+ months since age 18.\n• Medicals: Upfront panel physician exams apply to Canada, Australia, and New Zealand long-stay categories.',
      highlights: [
        'Check passport expiry before paying embassy fees',
        'Name spelling must match degrees & bank accounts',
      ],
      portalLink: { to: '/customer', label: 'Run Passport Check →' },
      followUps: [
        'How early should I apply before my travel date?',
        'What documents are mandatory for Schengen visa?',
      ],
    };
  }

  // 10. Specific Country Match from mockData
  const matchedCountry = countries.find(
    (c) =>
      q.includes(c.name.toLowerCase()) ||
      q.includes(c.city.toLowerCase()) ||
      (c.id === 'united-kingdom' && (q.includes('uk') || q.includes('britain'))) ||
      (c.id === 'united-states' && (q.includes('usa') || q.includes('america') || q.includes('f-1') || q.includes('i-20') || q.includes('sevis'))) ||
      (c.id === 'uae' && (q.includes('dubai') || q.includes('golden visa')))
  );

  if (matchedCountry) {
    return {
      text: `${matchedCountry.flag} ${matchedCountry.name} (${matchedCountry.city}) Visa Brief:\n\n${matchedCountry.summary}\n\n• Visa Categories: ${matchedCountry.visaCategories.join(', ')}\n• Avg Processing Time: ${matchedCountry.avgProcessing}\n• Historical Readiness: ${matchedCountry.approvalRate}\n• Key Requirements: ${matchedCountry.generalRequirements.join(' • ')}\n• Consultation Packages start from $${matchedCountry.startingPrice}.`,
      highlights: matchedCountry.packages.map((p) => `${p.title}: $${p.price} (${p.timeline})`),
      countryId: matchedCountry.id,
      countryName: matchedCountry.name,
      followUps: [
        `How do I verify my passport & talk to a specialist on WhatsApp?`,
        'Compare Canada vs UK vs Germany for Indian students',
      ],
    };
  }

  // 11. Schengen / Europe
  if (q.includes('schengen') || q.includes('europe')) {
    return {
      text: 'For a Schengen Tourist or Business Visa (France, Germany, Switzerland, etc.):\n• Passport valid 3+ months past Schengen departure\n• €30,000 minimum Schengen travel medical insurance\n• Day-by-day itinerary, hotel & flight reservations\n• 6-month bank statements, 3-yr ITR, and employer NOC / leave letter.',
      highlights: [
        'Apply at the embassy of your longest stay country',
        'Processing typically takes 10–21 calendar days',
      ],
      countryId: 'france',
      countryName: 'France (Schengen)',
      followUps: [
        'How early should I apply before my travel date?',
        'Why do tourist visas get rejected & how to avoid refusal?',
      ],
    };
  }

  // 12. Student / Work / PR / Tourist broad fallback
  if (q.includes('student') || q.includes('study')) {
    return {
      text: 'For a Student Visa, your core dossier needs:\n1. Unconditional Offer Letter (LOA / CAS / I-20 / CoE)\n2. First-year tuition & living funds (GIC, Blocked Account, or education loan)\n3. Academic transcripts & IELTS/TOEFL/PTE score\n4. Statement of Purpose (SOP) & passport.',
      highlights: [
        'Top study hubs: Canada, UK, Australia, Germany, USA',
        'Apply 3–4 months prior to intake start',
      ],
      countryId: 'canada',
      countryName: 'Canada',
      followUps: [
        'How to write a strong Statement of Purpose (SOP)?',
        'Can I get a student visa with a 2-year study gap?',
      ],
    };
  }

  if (q.includes('work') || q.includes('pr') || q.includes('residency') || q.includes('job') || q.includes('spouse') || q.includes('dependent')) {
    return {
      text: 'For Work Permits, Skilled Migration (PR), and Dependant Visas:\n• Employer-sponsored routes (UK CoS, Canada LMIA, Singapore COMPASS EP) require a valid job contract & salary threshold match.\n• Independent / Points routes (Germany Chancenkarte, Canada Express Entry, Australia 189/190) score age, degree equivalency (ECA/Anabin), work experience, and language test results.\n• Spouses & children can normally be bundled as dependants on long-term work and PR files.',
      highlights: [
        'Prepare reference letters on company letterhead with duties & salary',
        'Verify degree equivalency early (WES / Anabin)',
      ],
      countryId: 'germany',
      countryName: 'Germany',
      followUps: [
        'How does Germany Opportunity Card (Chancenkarte) work?',
        'How to get a UK Skilled Worker visa & CoS?',
      ],
    };
  }

  if (q.includes('tourist') || q.includes('visitor') || q.includes('when') || q.includes('early') || q.includes('time') || q.includes('fees') || q.includes('cost')) {
    return {
      text: 'Timeline & Visitor Planning Rules:\n• Apply 4–8 weeks before travel for Tourist/Schengen visas, and 3–5 months ahead for Student or Work visas.\n• Consultation packages on VISAIGO start from $189–$259 for Tourist/Visitor files and $329–$649 for Student, Work, and Residency roadmaps (excluding official embassy fees).',
      highlights: [
        'Strong home ties + clean 6-month bank flow = high approval',
        'Check exact country timelines in our Destinations directory',
      ],
      portalLink: { to: '/destinations', label: 'Browse All 12 Destinations →' },
      followUps: [
        'Why do tourist visas get rejected & how to avoid refusal?',
        'How much bank balance & ITR is needed for tourist visa?',
      ],
    };
  }

  // 13. Smart Universal Fallback (always helpful, never dead-end!)
  return {
    text: `Here is how VISAIGO can help with "${rawQuestion.trim()}":\n\nEvery immigration case depends on your destination, visa purpose (Tourist, Student, Work, or Residency), financial proof, and passport validity. Tell me the specific country name (e.g., Canada, UK, Germany, Australia, USA, Dubai) or pick one of the popular topics below—or connect directly with a licensed specialist on WhatsApp!`,
    highlights: [
      'Ask about any of 12 countries by name',
      'Ask about bank funds, IELTS, study gaps, or PR points',
      'Verify passport in Customer Portal for 1-on-1 WhatsApp advice',
    ],
    portalLink: { to: '/destinations', label: 'Explore 12 Countries →' },
    followUps: [
      'Compare Canada vs UK vs Germany for Indian students',
      'How do I verify my passport & talk to a specialist on WhatsApp?',
      'Why do tourist visas get rejected & how to avoid refusal?',
    ],
  };
}
