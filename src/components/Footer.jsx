import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDemo } from '../context/DemoContext';

const services = [
  ['/customer', 'Customer Visa Portal'],
  ['/student-loan-agents', 'Student Loan Agents'],
  ['/passport-agents', 'Passport Agents'],
  ['/flight-ticket-agents', 'Flight Ticket Agents'],
  ['/visa-verifiers', 'Visa Verifiers'],
  ['/legal-advisors', 'Legal Advisors'],
  ['/assistant', 'AI Assistant'],
  ['/how-to-download', 'Get the App'],
  ['/join-as-agent', 'Join as an agent'],
];
const policies = [
  ['/privacy', 'Privacy Policy'],
  ['/terms', 'Terms of Service'],
  ['/refunds', 'Refund Policy'],
];
const linkClass = 'inline-flex min-h-9 items-center rounded-sm text-sm text-[#455b78] transition-colors hover:text-[#0847BA] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0847BA] md:min-h-8';

function FooterLinks({ title, items, className }) {
  return (
    <nav aria-label={title} className={className}>
      <h2 className="text-sm font-bold text-[#142a49]">{title}</h2>
      <ul className="mt-2.5">
        {items.map(([url, label]) => (
          <li key={url}><Link to={url} className={linkClass}>{label}</Link></li>
        ))}
      </ul>
    </nav>
  );
}

export default function Footer() {
  const { siteSettings, countries } = useDemo();
  const brand = siteSettings?.brandName || 'VISAIGO';
  const destinations = [
    ['/destinations', `All ${countries.length || 195} Countries`],
    ['/customer/country/canada', 'Canada'],
    ['/customer/country/united-kingdom', 'United Kingdom'],
    ['/customer/country/australia', 'Australia'],
    ['/customer/country/germany', 'Germany'],
  ];

  const socialLinks = [
    { label: 'Instagram', url: siteSettings?.socialInstagram },
    { label: 'LinkedIn', url: siteSettings?.socialLinkedin },
    { label: 'YouTube', url: siteSettings?.socialYoutube },
    { label: 'Facebook', url: siteSettings?.socialFacebook },
    { label: 'X / Twitter', url: siteSettings?.socialX },
  ].filter(({ url }) => Boolean(url?.trim()));

  return (
    <footer className="mobile-safe-bottom border-t border-[#e5edf8] bg-white text-[#455b78]">
      <div className="mx-auto w-full max-w-[1440px] px-[15px] pt-5 md:px-[30px] md:pt-12">
        <div className="grid grid-cols-2 gap-x-5 gap-y-6 lg:grid-cols-[minmax(240px,1.7fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
          <div className="col-span-2 border-b border-[#eaf0f8] pb-5 text-center lg:col-span-1 lg:border-b-0 lg:pb-0 lg:text-left">
            <Link to="/" className="inline-flex max-w-full items-center rounded-[12px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0847BA]">
              <img
                src={siteSettings?.logoUrl || '/logo.png'}
                alt={brand}
                className="h-16 w-auto max-w-full object-contain object-left sm:h-[76px]"
              />
            </Link>
            {siteSettings?.footerDescription && <p className="mx-auto mt-1 max-w-sm text-sm leading-relaxed text-[#455b78] lg:mx-0 lg:mt-2">{siteSettings.footerDescription}</p>}
            <address className="mx-auto mt-3 grid w-fit max-w-full gap-2 text-left text-sm leading-relaxed not-italic lg:mx-0 lg:mt-4">
              {siteSettings?.supportEmail && (
                <p className="flex items-start gap-2.5 break-all">
                  <Mail aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#0847BA]" /> {siteSettings.supportEmail}
                </p>
              )}
              {siteSettings?.supportPhone && (
                <p className="flex items-start gap-2.5">
                  <Phone aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#0847BA]" /> {siteSettings.supportPhone}
                </p>
              )}
              {siteSettings?.officeAddress && (
                <p className="flex items-start gap-2.5">
                  <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#0847BA]" /> {siteSettings.officeAddress}
                </p>
              )}
            </address>
          </div>

          <FooterLinks title="Destinations" items={destinations} className="lg:border-l lg:border-[#e5edf8] lg:pl-6" />
          <FooterLinks title="Services" items={services} className="border-l border-[#e5edf8] pl-4 lg:pl-6" />
          <div className="col-span-2 grid grid-cols-2 gap-5 border-t border-[#e5edf8] pt-5 lg:col-span-1 lg:grid-cols-1 lg:content-start lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
            <FooterLinks title="Legal" items={policies} />
            {socialLinks.length > 0 && (
              <nav aria-label="Social links" className="border-l border-[#e5edf8] pl-4 lg:border-t lg:border-l-0 lg:pt-4 lg:pl-0">
                <h2 className="text-sm font-bold text-[#142a49]">Follow {brand}</h2>
                <ul className="mt-2.5 flex flex-wrap gap-1.5">
                  {socialLinks.map(({ label, url }) => (
                    <li key={label}>
                      <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-8 items-center gap-1 rounded-[9px] border border-[#dce7f8] bg-[#f5f8ff] px-2 text-xs font-medium text-[#24456c] hover:bg-[#eaf2ff]">
                        {label} <ExternalLink aria-hidden="true" className="size-3" />
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
        </div>

        <div className="mt-5 flex flex-col items-center gap-1 border-t border-[#e5edf8] py-3 text-center text-xs text-[#52647b] sm:mt-9 sm:flex-row sm:justify-between sm:gap-2 sm:py-4">
          <p>© {new Date().getFullYear()} {brand}</p>
          {siteSettings?.tagline && <p>{siteSettings.tagline}</p>}
        </div>
      </div>
    </footer>
  );
}
