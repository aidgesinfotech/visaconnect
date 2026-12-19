import bcrypt from 'bcryptjs';
import { pool, safeJsonParse } from './db.js';
import { env } from './env.js';
import { ALL_195_COUNTRIES } from './data/countries197.js';
import { withCoreVisaTypes } from '../shared/visaTypes.js';
import { ensureCountryImages } from './scripts/generateCountryImages.js';
import { ensureQaDemoEngagement } from './seedDemoEngagement.js';

function buildAddonPackages(countryId, countryName, startingPrice = 120) {
  const base = Math.max(99, Number(startingPrice) || 120);
  return [
    {
      id: `${countryId}-business`,
      category: 'Business',
      title: `${countryName} Business Visa Prep`,
      price: Math.round(base * 1.15),
      timeline: '1–3 weeks',
      description: `Invitation, employer letter, and itinerary review for short business visits to ${countryName}.`,
      features: ['Invitation / NOC audit', 'Meeting itinerary alignment', 'Funding checklist'],
      eligibility: `For meetings, conferences, and commercial visits to ${countryName}.`,
    },
    {
      id: `${countryId}-transit`,
      category: 'Transit',
      title: `${countryName} Transit Clearance`,
      price: Math.round(base * 0.65),
      timeline: '3–10 days',
      description: `Confirm layover rules and assemble onward tickets for transit through ${countryName}.`,
      features: ['Airside / layover check', 'Onward ticket pairing', 'Airline document list'],
      eligibility: `For passengers connecting through ${countryName}.`,
    },
  ];
}

async function ensureBusinessTransitVisaTypes() {
  const [rows] = await pool.query('SELECT id, name, starting_price, visa_categories, packages FROM countries');
  let updated = 0;
  for (const row of rows) {
    const prevCategories = safeJsonParse(row.visa_categories, []);
    const prevPackages = safeJsonParse(row.packages, []);
    const categories = withCoreVisaTypes(prevCategories);
    const packages = Array.isArray(prevPackages) ? [...prevPackages] : [];
    const hasBusiness = packages.some((pkg) => pkg?.category === 'Business' || pkg?.id === `${row.id}-business`);
    const hasTransit = packages.some((pkg) => pkg?.category === 'Transit' || pkg?.id === `${row.id}-transit`);
    const addons = buildAddonPackages(row.id, row.name, row.starting_price).filter((pkg) => {
      if (pkg.category === 'Business' && hasBusiness) return false;
      if (pkg.category === 'Transit' && hasTransit) return false;
      return true;
    });
    const nextPackages = addons.length ? [...packages, ...addons] : packages;
    const nextCats = JSON.stringify(categories);
    const nextPkgs = JSON.stringify(nextPackages);
    if (JSON.stringify(prevCategories) === nextCats && JSON.stringify(prevPackages) === nextPkgs) continue;
    await pool.query(
      'UPDATE countries SET visa_categories = ?, packages = ? WHERE id = ?',
      [nextCats, nextPkgs, row.id]
    );
    updated += 1;
  }
  if (updated) console.log(`Added Business & Transit visa types on ${updated} countries.`);
}

export async function seedDatabaseIfNeeded() {
  if (!process.env.VERCEL) ensureCountryImages();

  // Import missing country reference records without replacing records maintained in MySQL.
  const [existingCountries] = await pool.query('SELECT id, iso2 FROM countries');
  const existingIds = new Set(existingCountries.map(({ id }) => id));
  const existingCodes = new Set(existingCountries.map(({ iso2 }) => iso2?.toLowerCase()));
  const missingCountries = ALL_195_COUNTRIES.filter(({ id, iso2 }) => !existingIds.has(id) && !existingCodes.has(iso2.toLowerCase()));
  if (missingCountries.length) {
    const chunkSize = 50;
    for (let i = 0; i < missingCountries.length; i += chunkSize) {
      const batch = missingCountries.slice(i, i + chunkSize);
      const values = batch.map((c) => [
        c.id,
        c.iso2,
        c.name,
        c.flag,
        c.flagUrl,
        c.region,
        c.city,
        c.tagline,
        c.summary,
        c.image,
        JSON.stringify(c.visaCategories),
        c.avgProcessing,
        c.approvalRate,
        c.startingPrice,
        JSON.stringify(c.packages),
        JSON.stringify(c.checklist),
      ]);
      await pool.query(
        `INSERT INTO countries
          (id, iso2, name, flag, flag_url, region, city, tagline, summary, image, visa_categories, avg_processing, approval_rate, starting_price, packages, checklist)
         VALUES ?
         ON DUPLICATE KEY UPDATE id = countries.id`,
        [values]
      );
    }
    console.log(`Imported ${missingCountries.length} missing country records.`);
  }

  await ensureBusinessTransitVisaTypes();

  // 1B. Seed default Site Branding, Logo, Business Details & Social Media (Admin editable)
  const [[{ settingsCount }]] = await pool.query('SELECT COUNT(*) AS settingsCount FROM site_settings');
  if (settingsCount === 0) {
    await pool.query(
      `INSERT INTO site_settings (
        id, brand_name, tagline, logo_url, support_email, support_phone, whatsapp_number,
        office_address, footer_description, social_instagram, social_linkedin, social_youtube, social_facebook, social_x
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        1,
        'VISAIGO',
        'Fly · Travel · Settle · Thrive',
        '/logo.png',
        'support@visaigo.com',
        '+91 98200 11223',
        '+919820011223',
        'Bandra Kurla Complex, Mumbai · Surat · London · Toronto',
        'Global visa advisory, student loans, passport assistance, and airfare desk powered by verified specialists across 195 countries.',
        'https://instagram.com/visaigo',
        'https://linkedin.com/company/visaigo',
        'https://youtube.com/@visaigo',
        'https://facebook.com/visaigo',
        'https://x.com/visaigo',
      ]
    );
  }

  await pool.query("UPDATE site_settings SET footer_description = REPLACE(footer_description, '197 countries', '195 countries') WHERE footer_description LIKE '%197 countries%'");
  await pool.query("UPDATE agent_plans SET features = REPLACE(features, '197 world countries', '195 world countries') WHERE features LIKE '%197 world countries%'");

  // 2. Seed 4 Agent Type Subscription Plans (Admin editable)
  const [[{ planCount }]] = await pool.query('SELECT COUNT(*) AS planCount FROM agent_plans');
  if (planCount < 4) {
    const plans = [
      [
        'visa',
        'Visa Consultant',
        'Global Visa Partner Pro',
        5000,
        'paid_24h',
        499,
        'Monthly partner listing across your licensed countries. Customers unlock your desk via a ₹499 / 24h country pass.',
        JSON.stringify([
          'List across any of the 195 world countries',
          'Receive passport-verified country-locked leads',
          'Video work showcase & custom agency branding',
          'Direct WhatsApp & Admin CRM tracking',
        ]),
      ],
      [
        'student_loan',
        'Student Loan Specialist',
        'Education Finance Partner',
        3500,
        'free_home',
        0,
        'Monthly subscription for Education Loan specialists. Displayed FREE to all students directly on the Home Page.',
        JSON.stringify([
          'Featured FREE on VISAIGO Home Page directory',
          'Zero customer unlock fee (direct WhatsApp leads)',
          'Showcase bank/NBFC sanction stories with video',
          'Custom financial branding & co-applicant support',
        ]),
      ],
      [
        'passport',
        'Passport Agent',
        'Passport Desk Partner',
        2500,
        'free_home',
        0,
        'Monthly subscription for Passport Assistance & Renewal agents. Featured FREE on the Home Page for travelers.',
        JSON.stringify([
          'Featured FREE on VISAIGO Home Page directory',
          'Fresh, Tatkal, Renewal & PCC appointment leads',
          'Upload office walkthrough & process guide videos',
          'Custom agency logo, address & service badges',
        ]),
      ],
      [
        'flight_ticket',
        'Flight Ticket Agent',
        'Airfare & Itinerary Partner',
        3000,
        'free_home',
        0,
        'Monthly subscription for Flight Booking, Dummy Ticket & Student Airfare agents. Shown FREE on the Home Page.',
        JSON.stringify([
          'Featured FREE on VISAIGO Home Page directory',
          'Student fare, group booking & visa-itinerary leads',
          'Showcase airline partner deals via work videos',
          'Custom agency branding & instant WhatsApp connect',
        ]),
      ],
    ];
    await pool.query(
      `INSERT IGNORE INTO agent_plans
        (agent_type, display_name, plan_title, monthly_fee_inr, customer_access_type, customer_pass_fee_inr, description, features)
       VALUES ?`,
      [plans]
    );
  }

  await pool.query(`
    INSERT IGNORE INTO agent_plans
      (agent_type, display_name, plan_title, monthly_fee_inr, customer_access_type, customer_pass_fee_inr, description, features)
    VALUES ?
  `, [[
    ['visa_verifier', 'Visa Verifier', 'Visa Verification Partner', 3000, 'paid_application', 499,
      'Review test-paid visa applications and send replies to customers in their dashboard.', JSON.stringify(['Assigned applications', 'Private review dashboard'])],
    ['legal_advisor', 'Legal Advisor', 'Immigration Legal Partner', 3000, 'free_home', 0,
      'Connect with customers seeking immigration-related legal advice.', JSON.stringify(['Public specialist profile', 'Direct WhatsApp inquiries'])],
  ]]);

  // 3. Seed Admin account
  const [[{ adminCount }]] = await pool.query('SELECT COUNT(*) AS adminCount FROM admins');
  if (adminCount === 0) {
    const adminHash = await bcrypt.hash('Admin@2026', 10);
    await pool.query(
      `INSERT INTO admins (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)`,
      ['admin-1', 'Super Admin', 'admin@visaigo.com', adminHash, 'Super Admin']
    );
  }

  // QA demo logins (customer@demo.test ↔ visa@demo.test): active Canada pass + sample chat
  try {
    const demo = await ensureQaDemoEngagement();
    if (demo.ok) console.log(`QA demo chat ready · pass until ${demo.passExpiresAt}`);
    else console.warn('QA demo chat skipped:', demo.error);
  } catch (err) {
    console.warn('QA demo chat seed failed:', err.message);
  }

  if (!env.seedDemoData) return;

  // 4. Seed Verified Active Agents across all 4 categories (Visa, Student Loan, Passport, Flight Ticket)
  const [[{ agentCount }]] = await pool.query('SELECT COUNT(*) AS agentCount FROM agents');
  if (agentCount === 0) {
    const agentHash = await bcrypt.hash('Agent@2026', 10);
    const seedAgents = [
      // VISA CONSULTANTS (Covering 14 active countries out of 197 — remaining ~183 stay Locked until new agents join!)
      {
        id: 'agent-sarah',
        agent_type: 'visa',
        name: 'Sarah Thompson',
        email: 'sarah@northstarvisa.in',
        agency: 'NorthStar Global Migration',
        avatar: '/images/agent-1.jpg',
        whatsapp: '+919820011223',
        whatsapp_display: '+91 98200 11223',
        countries: ['canada', 'united-states', 'united-kingdom'],
        experience_years: 9,
        languages: ['English', 'Hindi', 'Punjabi'],
        bio: 'Licensed immigration advisor specializing in Express Entry PR, Study Permits, and UK Skilled Worker routes.',
        license_number: 'RCIC-R709412',
        license_doc: '/images/visa-audit.jpg',
        face_selfie_url: '/images/agent-1.jpg',
        office_video_url: '/images/visa-consult.jpg',
        bank_account_holder: 'NorthStar Global Migration Pvt Ltd',
        bank_account_number: '50200048291032',
        bank_ifsc: 'HDFC0000241',
        bank_name: 'HDFC Bank',
        bank_proof_doc: '/images/visa-docs.jpg',
        passport_number: 'N8492014',
        passport_doc: '/images/visa-passport.jpg',
        brand_logo: '/images/visa-consult.jpg',
        brand_tagline: 'ICCRC-Aligned Canada & UK Relocation Specialists',
        office_address: 'Bandra Kurla Complex, Mumbai, India',
        website_url: 'https://northstarvisa.in',
        services_offered: ['Express Entry PR', 'SDS Study Permits', 'UK Skilled Worker'],
        work_showcase_videos: [
          {
            id: 'vid-sarah-1',
            title: 'Canada Express Entry 14-Day PPR Walkthrough',
            caption: 'How we structured CRS 512 documentation & clean fund proofs.',
            videoUrl: '/images/dest-canada.jpg',
            duration: '01:45',
          },
        ],
        verification_status: 'verified',
        subscription_plan: 'Global Visa Partner Pro',
        subscription_status: 'active',
        subscription_fee_inr: 5000,
        subscription_expires_at: '2027-01-08',
        rating: 4.95,
        clients_helped: 420,
      },
      {
        id: 'agent-rajeev',
        agent_type: 'visa',
        name: 'Rajeev Malhotra',
        email: 'rajeev@eurobridge.in',
        agency: 'EuroBridge Immigration Advisory',
        avatar: '/images/agent-2.jpg',
        whatsapp: '+919811133445',
        whatsapp_display: '+91 98111 33445',
        countries: ['germany', 'ireland', 'switzerland', 'france', 'united-kingdom'],
        experience_years: 11,
        languages: ['English', 'Hindi', 'German'],
        bio: 'Dedicated EU Blue Card, Opportunity Card, and Schengen business/student visa specialist.',
        license_number: 'EU-REG-44219',
        license_doc: '/images/visa-audit.jpg',
        face_selfie_url: '/images/agent-2.jpg',
        office_video_url: '/images/visa-consult.jpg',
        bank_account_holder: 'EuroBridge Immigration LLP',
        bank_account_number: '00421020003918',
        bank_ifsc: 'ICIC0000042',
        bank_name: 'ICICI Bank',
        bank_proof_doc: '/images/visa-docs.jpg',
        passport_number: 'P9381204',
        passport_doc: '/images/visa-passport.jpg',
        brand_logo: '/images/dest-germany.jpg',
        brand_tagline: 'Trusted Gateway for Germany Opportunity Card & EU Visas',
        office_address: 'Connaught Place, New Delhi, India',
        website_url: 'https://eurobridge.in',
        services_offered: ['Germany Opportunity Card', 'EU Blue Card', 'Schengen Priority'],
        work_showcase_videos: [
          {
            id: 'vid-rajeev-1',
            title: 'Germany Chancenkarte (Opportunity Card) Live Case Study',
            caption: 'Blocked account, APS verification & point breakdown explained.',
            videoUrl: '/images/dest-germany.jpg',
            duration: '02:10',
          },
        ],
        verification_status: 'verified',
        subscription_plan: 'Global Visa Partner Pro',
        subscription_status: 'active',
        subscription_fee_inr: 5000,
        subscription_expires_at: '2027-01-08',
        rating: 4.92,
        clients_helped: 515,
      },
      {
        id: 'agent-chloe',
        agent_type: 'visa',
        name: 'Chloe Bennett',
        email: 'chloe@pacificpaths.in',
        agency: 'Pacific Paths Visa Desk',
        avatar: '/images/agent-3.jpg',
        whatsapp: '+919876500112',
        whatsapp_display: '+91 98765 00112',
        countries: ['australia', 'new-zealand', 'singapore', 'japan', 'united-arab-emirates'],
        experience_years: 8,
        languages: ['English', 'Mandarin'],
        bio: 'MARA-aligned skilled migration, Australia 189/190 PR, Singapore EP & UAE Golden Visa consultant.',
        license_number: 'MARN-1920481',
        license_doc: '/images/visa-audit.jpg',
        face_selfie_url: '/images/agent-3.jpg',
        office_video_url: '/images/visa-consult.jpg',
        bank_account_holder: 'Pacific Paths Consultancy',
        bank_account_number: '391002918475',
        bank_ifsc: 'AXIS0000192',
        bank_name: 'Axis Bank',
        bank_proof_doc: '/images/visa-docs.jpg',
        passport_number: 'A7120391',
        passport_doc: '/images/visa-passport.jpg',
        brand_logo: '/images/dest-australia.jpg',
        brand_tagline: 'APAC, ANZ & UAE Golden Visa Specialists',
        office_address: 'Indiranagar, Bengaluru, India',
        website_url: 'https://pacificpaths.in',
        services_offered: ['Australia Subclass 189/190', 'NZ AEWV Work', 'UAE 10-Yr Golden Visa'],
        work_showcase_videos: [
          {
            id: 'vid-chloe-1',
            title: 'Australia PR 85-Point Skill Assessment Approved in 19 Days',
            caption: 'ACS skill check & state nomination strategy.',
            videoUrl: '/images/dest-australia.jpg',
            duration: '01:55',
          },
        ],
        verification_status: 'verified',
        subscription_plan: 'Global Visa Partner Pro',
        subscription_status: 'active',
        subscription_fee_inr: 5000,
        subscription_expires_at: '2027-01-08',
        rating: 4.94,
        clients_helped: 310,
      },
      // STUDENT LOAN SPECIALISTS (Displayed FREE on Home Page!)
      {
        id: 'agent-loan-arjun',
        agent_type: 'student_loan',
        name: 'Arjun Deshmukh',
        email: 'arjun@edufundpro.in',
        agency: 'EduFund Pro Global Loans',
        avatar: '/images/agent-4.jpg',
        whatsapp: '+919822044551',
        whatsapp_display: '+91 98220 44551',
        countries: ['canada', 'united-kingdom', 'united-states', 'germany', 'australia'],
        experience_years: 7,
        languages: ['English', 'Hindi', 'Marathi'],
        bio: 'Secured & non-collateral overseas education loans up to ₹1.5 Cr from SBI, HDFC Credila, Axis, and Prodigy.',
        license_number: 'DSA-FIN-90211',
        license_doc: '/images/visa-audit.jpg',
        face_selfie_url: '/images/agent-4.jpg',
        office_video_url: '/images/visa-consult.jpg',
        bank_account_holder: 'EduFund Pro Financial Services',
        bank_account_number: '918273645019',
        bank_ifsc: 'SBIN0004120',
        bank_name: 'State Bank of India',
        bank_proof_doc: '/images/visa-docs.jpg',
        passport_number: 'L4489102',
        passport_doc: '/images/visa-passport.jpg',
        brand_logo: '/images/visa-consult.jpg',
        brand_tagline: '48-Hour Sanction Letters • Zero Processing Hidden Fee',
        office_address: 'FC Road, Pune, Maharashtra',
        website_url: 'https://edufundpro.in',
        services_offered: ['Non-Collateral up to ₹75L', 'GIC & Blocked Account Transfer', 'Forex Rate Lock'],
        work_showcase_videos: [
          {
            id: 'vid-loan-1',
            title: 'How We Got ₹68L Non-Collateral Loan Approved in 3 Days',
            caption: 'Watch complete co-applicant ITR & university offer sanction walkthrough.',
            videoUrl: '/images/visa-consult.jpg',
            duration: '02:05',
          },
        ],
        verification_status: 'verified',
        subscription_plan: 'Education Finance Partner',
        subscription_status: 'active',
        subscription_fee_inr: 3500,
        subscription_expires_at: '2027-01-08',
        rating: 4.96,
        clients_helped: 640,
      },
      {
        id: 'agent-loan-kavya',
        agent_type: 'student_loan',
        name: 'Kavya Nair',
        email: 'kavya@scholarbridge.in',
        agency: 'ScholarBridge Loan Desk',
        avatar: '/images/agent-5.jpg',
        whatsapp: '+919845077889',
        whatsapp_display: '+91 98450 77889',
        countries: ['united-kingdom', 'ireland', 'canada', 'australia'],
        experience_years: 6,
        languages: ['English', 'Malayalam', 'Hindi'],
        bio: 'Dedicated specialist for low-interest public-bank education loans, moratorium planning & UK 28-day funds.',
        license_number: 'DSA-FIN-88124',
        license_doc: '/images/visa-audit.jpg',
        face_selfie_url: '/images/agent-5.jpg',
        office_video_url: '/images/visa-consult.jpg',
        bank_account_holder: 'ScholarBridge Advisory LLP',
        bank_account_number: '601928374650',
        bank_ifsc: 'HDFC0001820',
        bank_name: 'HDFC Bank',
        bank_proof_doc: '/images/visa-docs.jpg',
        passport_number: 'K7829103',
        passport_doc: '/images/visa-passport.jpg',
        brand_logo: '/images/dest-uk.jpg',
        brand_tagline: '8.75% Starting ROI • 100% Tuition + Living Expense Cover',
        office_address: 'MG Road, Kochi, Kerala',
        website_url: 'https://scholarbridge.in',
        services_offered: ['Public Bank Subsidy Loans', 'UK CAS Sanction Letters', 'USD/GBP Wire Desk'],
        work_showcase_videos: [
          {
            id: 'vid-loan-2',
            title: 'UK & Ireland Sanction Letter Timing Guide',
            caption: 'Ensure embassy-compliant disbursement letters on first attempt.',
            videoUrl: '/images/dest-uk.jpg',
            duration: '01:50',
          },
        ],
        verification_status: 'verified',
        subscription_plan: 'Education Finance Partner',
        subscription_status: 'active',
        subscription_fee_inr: 3500,
        subscription_expires_at: '2027-01-08',
        rating: 4.91,
        clients_helped: 385,
      },
      // PASSPORT ASSISTANCE AGENTS (Displayed FREE on Home Page!)
      {
        id: 'agent-pass-rohit',
        agent_type: 'passport',
        name: 'Rohit Kulkarni',
        email: 'rohit@swiftpassport.in',
        agency: 'SwiftPass Documentation Hub',
        avatar: '/images/agent-2.jpg',
        whatsapp: '+919890012340',
        whatsapp_display: '+91 98900 12340',
        countries: ['india'],
        experience_years: 8,
        languages: ['English', 'Hindi', 'Gujarati'],
        bio: 'End-to-end Fresh Passport, Tatkal PSK slots, Damaged/Lost Re-issue, Name Correction & Police Clearance (PCC).',
        license_number: 'PSK-ASSIST-5519',
        license_doc: '/images/visa-audit.jpg',
        face_selfie_url: '/images/agent-2.jpg',
        office_video_url: '/images/visa-consult.jpg',
        bank_account_holder: 'SwiftPass Docs Pvt Ltd',
        bank_account_number: '445566778899',
        bank_ifsc: 'ICIC0002109',
        bank_name: 'ICICI Bank',
        bank_proof_doc: '/images/visa-docs.jpg',
        passport_number: 'R9918273',
        passport_doc: '/images/visa-passport.jpg',
        brand_logo: '/images/visa-passport.jpg',
        brand_tagline: 'Same-Week Tatkal Slots & Error-Free PSK Documentation',
        office_address: 'Ring Road, Surat, Gujarat',
        website_url: 'https://swiftpassport.in',
        services_offered: ['Tatkal Appointment Booking', 'Renewal & Extra Pages', 'Apostille & PCC'],
        work_showcase_videos: [
          {
            id: 'vid-pass-1',
            title: '3 Common PSK Objection Mistakes to Avoid',
            caption: 'Address proof, Annexure D/E & ECR/ECNR checklist inside our office.',
            videoUrl: '/images/visa-passport.jpg',
            duration: '01:35',
          },
        ],
        verification_status: 'verified',
        subscription_plan: 'Passport Desk Partner',
        subscription_status: 'active',
        subscription_fee_inr: 2500,
        subscription_expires_at: '2027-01-08',
        rating: 4.93,
        clients_helped: 890,
      },
      // FLIGHT TICKET AGENTS (Displayed FREE on Home Page!)
      {
        id: 'agent-flight-meera',
        agent_type: 'flight_ticket',
        name: 'Meera Joshi',
        email: 'meera@skyfareglobal.in',
        agency: 'SkyFare International Desk',
        avatar: '/images/agent-3.jpg',
        whatsapp: '+919819955667',
        whatsapp_display: '+91 98199 55667',
        countries: ['canada', 'united-kingdom', 'united-states', 'united-arab-emirates', 'singapore'],
        experience_years: 10,
        languages: ['English', 'Hindi'],
        bio: 'IATA-partner airfare specialist offering Extra-Baggage Student Fares, Refundable Embassy Itineraries, & Group Tickets.',
        license_number: 'IATA-1430982',
        license_doc: '/images/visa-audit.jpg',
        face_selfie_url: '/images/agent-3.jpg',
        office_video_url: '/images/visa-consult.jpg',
        bank_account_holder: 'SkyFare Travels LLP',
        bank_account_number: '778899001122',
        bank_ifsc: 'AXIS0001044',
        bank_name: 'Axis Bank',
        bank_proof_doc: '/images/visa-docs.jpg',
        passport_number: 'M3301928',
        passport_doc: '/images/visa-passport.jpg',
        brand_logo: '/images/visa-airport.jpg',
        brand_tagline: 'Student Extra-Baggage Fares • Verifiable Visa Itineraries',
        office_address: 'Andheri East, Mumbai, India',
        website_url: 'https://skyfareglobal.in',
        services_offered: ['Student 46kg Baggage Fares', 'Verifiable PNR Hold for Visa', 'Zero-Markup Rescheduling'],
        work_showcase_videos: [
          {
            id: 'vid-flight-1',
            title: 'Save ₹18,000+ on Fall Student Tickets to Toronto & London',
            caption: 'Live GDS fare comparison & extra luggage allowances explained.',
            videoUrl: '/images/visa-airport.jpg',
            duration: '01:40',
          },
        ],
        verification_status: 'verified',
        subscription_plan: 'Airfare & Itinerary Partner',
        subscription_status: 'active',
        subscription_fee_inr: 3000,
        subscription_expires_at: '2027-01-08',
        rating: 4.94,
        clients_helped: 1120,
      },
    ];

    for (const a of seedAgents) {
      await pool.query(
        `INSERT INTO agents (
          id, agent_type, name, email, password_hash, agency, avatar, whatsapp, whatsapp_display,
          countries, experience_years, languages, bio,
          license_number, license_doc, face_selfie_url, office_video_url,
          bank_account_holder, bank_account_number, bank_ifsc, bank_name, bank_proof_doc,
          passport_number, passport_doc, documents,
          brand_logo, brand_tagline, office_address, website_url, services_offered, work_showcase_videos, work_posts,
          verification_status, subscription_plan, subscription_status, subscription_fee_inr, subscription_expires_at,
          rating, clients_helped
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          a.id,
          a.agent_type,
          a.name,
          a.email,
          agentHash,
          a.agency,
          a.avatar,
          a.whatsapp,
          a.whatsapp_display,
          JSON.stringify(a.countries),
          a.experience_years,
          JSON.stringify(a.languages),
          a.bio,
          a.license_number,
          a.license_doc,
          a.face_selfie_url,
          a.office_video_url,
          a.bank_account_holder,
          a.bank_account_number,
          a.bank_ifsc,
          a.bank_name,
          a.bank_proof_doc,
          a.passport_number,
          a.passport_doc,
          JSON.stringify([
            { name: 'License_Certificate.jpg', type: 'License', size: '1.2 MB' },
            { name: 'Owner_Passport_Bio.jpg', type: 'Passport', size: '940 KB' },
          ]),
          a.brand_logo,
          a.brand_tagline,
          a.office_address,
          a.website_url,
          JSON.stringify(a.services_offered),
          JSON.stringify(a.work_showcase_videos),
          JSON.stringify(a.work_posts || []),
          a.verification_status,
          a.subscription_plan,
          a.subscription_status,
          a.subscription_fee_inr,
          a.subscription_expires_at,
          a.rating,
          a.clients_helped,
        ]
      );
    }
  }

  // Clean up any legacy seeded placeholder rows already in MySQL
  await pool.query(
    `UPDATE agents SET email = REPLACE(email, '.demo', '.in'), website_url = REPLACE(COALESCE(website_url, ''), '.demo', '.in') WHERE email LIKE '%.demo' OR website_url LIKE '%.demo'`
  );
  await pool.query(
    `UPDATE agents SET office_video_url = '/images/visa-consult.jpg' WHERE office_video_url = 'demo-office-walkthrough'`
  );
  await pool.query(
    `UPDATE customers SET email = REPLACE(email, '.demo', '.in') WHERE email LIKE '%.demo'`
  );

  // Backfill rich verified specialist posts for showcase profiles if empty
  const defaultPostsByAgent = {
    'agent-loan-arjun': [
      {
        id: 'post-loan-arjun-1',
        title: '₹68 Lakhs Non-Collateral Education Loan Sanctioned in 72 Hours for Fall 2027 Admit',
        category: 'Loan Sanction Story',
        description:
          'Student admitted to University of Toronto (Computer Science) secured a ₹68L unsecured loan at 9.85% ROI with zero hidden processing markup. We coordinated directly with the NBFC credit team to validate co-applicant ITRs and released the official sanction letter needed for the Canadian GIC & SDS visa filing.',
        mediaUrl: '/images/dest-canada.jpg',
        mediaType: 'image',
        highlights: ['Zero Collateral', '9.85% Fixed/Floating Options', '72-Hr Sanction Letter'],
        publishedAt: '2026-12-06',
      },
      {
        id: 'post-loan-arjun-2',
        title: 'Germany Blocked Account (Expatrio / Coracle) + SBI Collateral Loan Checklist',
        category: 'Financial Guide',
        description:
          'Planning Master studies in Munich, Aachen, or Berlin? Compare public-bank secured rates from 8.55% with full tuition + living expense disbursement directly into your Euro blocked account.',
        mediaUrl: '/images/dest-germany.jpg',
        mediaType: 'image',
        highlights: ['Public Bank Subsidies', 'Blocked Account Wire', 'Moratorium Period'],
        publishedAt: '2026-12-02',
      },
    ],
    'agent-loan-kavya': [
      {
        id: 'post-loan-kavya-1',
        title: 'UK 28-Day Rule & CAS Deposit Sanction Letter Structuring Without Delays',
        category: 'Sanction Case Study',
        description:
          'Assisted a Bengaluru engineering graduate attending Imperial College London with an £42,000 sanction letter structured specifically to pass UKVI 28-day financial verification on the first submission.',
        mediaUrl: '/images/dest-uk.jpg',
        mediaType: 'image',
        highlights: ['UKVI Compliant Format', '8.75% Starting ROI', 'Forex Markup Saved'],
        publishedAt: '2026-12-05',
      },
    ],
    'agent-pass-rohit': [
      {
        id: 'post-pass-rohit-1',
        title: 'Same-Week Tatkal PSK Slots & Pre-Audit for Urgent Student Visa Deadlines',
        category: 'Tatkal Update',
        description:
          'Avoid costly PSK counter objections due to Annexure D/E mismatches, ECR/ECNR eligibility gaps, or address proof formatting. Our Surat & Mumbai desk pre-audits every document before your biometric appointment.',
        mediaUrl: '/images/visa-passport.jpg',
        mediaType: 'image',
        highlights: ['Same-Week Tatkal', 'Annexure Audit Included', 'PCC & Apostille Support'],
        publishedAt: '2026-12-07',
      },
      {
        id: 'post-pass-rohit-2',
        title: 'MEA Apostille & Police Clearance Certificate (PCC) Express Desk',
        category: 'Compliance Guide',
        description:
          'Applying for European work permits, Germany Opportunity Card, or family reunification? Book verified MEA Apostille and PSK PCC slots with doorstep document tracking.',
        mediaUrl: '/images/visa-docs.jpg',
        mediaType: 'image',
        highlights: ['MEA Apostille', 'PSK PCC Filing', 'Name/DOB Correction'],
        publishedAt: '2026-12-01',
      },
    ],
    'agent-flight-meera': [
      {
        id: 'post-flight-meera-1',
        title: 'Student Special 2x23kg + Cabin Baggage Fares to Toronto, London & Melbourne',
        category: 'Airfare Deal',
        description:
          'Exclusive IATA student consolidated fares on Emirates, Qatar Airways, British Airways, and Air India — saving ₹14,000–₹22,000 compared to retail portals with free first date-change flexibility.',
        mediaUrl: '/images/visa-airport.jpg',
        mediaType: 'image',
        highlights: ['46kg Check-In Baggage', 'Flexible Date Change', 'Direct GDS Ticket'],
        publishedAt: '2026-12-07',
      },
      {
        id: 'post-flight-meera-2',
        title: '100% Verifiable Embassy Hold Itinerary (PNR) for Schengen & UK Visas',
        category: 'Visa Itinerary',
        description:
          'Need a verifiable flight reservation for VFS Schengen or UK embassy submission before risking non-refundable full-fare purchases? Get live GDS PNR holds checked directly on airline websites.',
        mediaUrl: '/images/dest-france.jpg',
        mediaType: 'image',
        highlights: ['Live Airline PNR', 'VFS & Embassy Accepted', 'Instant PDF Issue'],
        publishedAt: '2026-12-03',
      },
    ],
    'agent-rajeev': [
      {
        id: 'post-rajeev-1',
        title: 'Germany Opportunity Card (Chancenkarte) — 6-Point Eligibility Breakdown',
        category: 'Visa Case Study',
        description:
          'Helping Indian IT & engineering professionals qualify for Germany’s 1-year job-seeker residence permit with full ZAB/Anabin verification and blocked account structuring.',
        mediaUrl: '/images/dest-germany.jpg',
        mediaType: 'image',
        highlights: ['Anabin Check', 'Points Audit', 'Embassy File Prep'],
        publishedAt: '2026-12-04',
      },
    ],
    'agent-chloe': [
      {
        id: 'post-chloe-1',
        title: 'Australia Subclass 189/190 & UAE 10-Year Golden Visa Timeline Update',
        category: 'Migration Update',
        description:
          'Updated EOI invitation thresholds for healthcare, software, and engineering occupations in NSW & Victoria plus fast-track UAE salary-equivalency Golden Visa approvals.',
        mediaUrl: '/images/dest-australia.jpg',
        mediaType: 'image',
        highlights: ['MARA Compliant', 'ACS / Engineers Australia', 'UAE Golden Visa'],
        publishedAt: '2026-12-04',
      },
    ],
  };

  for (const [agId, posts] of Object.entries(defaultPostsByAgent)) {
    await pool.query(
      `UPDATE agents SET work_posts = ? WHERE id = ? AND (work_posts IS NULL OR JSON_LENGTH(work_posts) = 0)`,
      [JSON.stringify(posts), agId]
    );
  }

  // 5. Seed Initial Customers
  const [[{ custCount }]] = await pool.query('SELECT COUNT(*) AS custCount FROM customers');
  if (custCount === 0) {
    const custHash = await bcrypt.hash('Traveler@2026', 10);
    await pool.query(
      `INSERT INTO customers (
        id, name, email, phone, password_hash, nationality, issuing_country,
        passport_number, dob, passport_expiry, uploaded_file, verification_status,
        selected_country_id, saved_destinations, submitted_at
      ) VALUES ?`,
      [
        [
          [
            'cust-maya',
            'Maya Rao',
            'maya.rao@visaigo.in',
            '+91 98201 44510',
            custHash,
            'India',
            'India',
            'Z4829104',
            '1998-04-12',
            '2032-08-19',
            'Maya_Rao_Passport_Bio.jpg',
            'verified',
            'canada',
            JSON.stringify(['canada', 'germany']),
            '2026-12-03',
          ],
          [
            'cust-alex',
            'Alex Morgan',
            'alex.morgan@visaigo.in',
            '+91 98111 22334',
            custHash,
            'India',
            'India',
            'M9123401',
            '1996-05-14',
            '2031-11-22',
            'Alex_Morgan_Passport.pdf',
            'verified',
            'united-kingdom',
            JSON.stringify(['united-kingdom', 'australia']),
            '2026-12-04',
          ],
        ],
      ]
    );
  }

}
