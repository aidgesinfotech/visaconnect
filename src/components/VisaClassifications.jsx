import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Briefcase,
  Building2,
  Check,
  GraduationCap,
  House,
  Plane,
} from 'lucide-react';

const categories = [
  {
    id: 'Tourist',
    label: 'Visitor',
    title: 'Prepare for a short visit',
    description: 'For a holiday or family visit, keep the purpose, dates, and planned funding clear across your documents.',
    pathways: ['Tourism', 'Family visits', 'Short stays'],
    points: ['Outline your travel dates and itinerary.', 'Gather funding and accommodation details.', 'Include an invitation if your route calls for one.'],
    image: '/images/specialists/flights.webp',
    icon: Plane,
  },
  {
    id: 'Student',
    label: 'Student',
    title: 'Study abroad',
    description: 'Once you have an offer, organise your admission documents, academic history, and funding for the course. Check the destination’s requirements before you file.',
    pathways: ['University study', 'Postgraduate study', 'Research programmes'],
    points: ['Save your admission letter and course dates.', 'Gather tuition and living-cost funding evidence.', 'Keep transcripts and language results handy.'],
    image: '/images/specialists/student-loans.webp',
    icon: GraduationCap,
  },
  {
    id: 'Work',
    label: 'Work',
    title: 'Work overseas',
    description: 'Start with the role you plan to take and check whether the route needs an employer sponsor. Keep your job details and employment records consistent.',
    pathways: ['Employer sponsorship', 'Skilled work', 'Company transfer'],
    points: ['Gather the offer letter or signed contract.', 'Confirm the sponsor and job details.', 'Prepare qualifications and experience letters.'],
    image: '/images/visa-docs.jpg',
    icon: Briefcase,
  },
  {
    id: 'Residency',
    label: 'Residency',
    title: 'Plan a long-term move',
    description: 'Compare residency routes based on your skills, employment history, or family situation. Gather the records that support the route you’re considering.',
    pathways: ['Skilled migration', 'Family routes', 'Long-term residence'],
    points: ['Check the eligibility criteria for your route.', 'Organise identity and family documents.', 'Check which clearances or medicals apply.'],
    image: '/images/visa-consult.jpg',
    icon: House,
  },
  {
    id: 'Business',
    label: 'Business',
    title: 'Travel for meetings & events',
    description: 'For conferences, client visits, or company travel. Keep invitation letters, employer NOC, and trip funding aligned with the stated purpose.',
    pathways: ['Meetings', 'Conferences', 'Corporate visits'],
    points: ['Collect invitation or event registration.', 'Add employer leave / NOC where needed.', 'Match bank proof to trip length and purpose.'],
    image: '/images/visa-consult.jpg',
    icon: Building2,
  },
  {
    id: 'Transit',
    label: 'Transit',
    title: 'Clear a layover or connection',
    description: 'When you pass through a hub airport or need an airport transit visa, confirm whether you leave the airside zone and which documents the airline or embassy expects.',
    pathways: ['Airport transit', 'Connecting flights', 'Layover stays'],
    points: ['Confirm if a transit visa is required for your passport.', 'Keep onward tickets and visa for the final destination ready.', 'Check layover length and airside rules.'],
    image: '/images/specialists/flights.webp',
    icon: ArrowLeftRight,
  },
];

export default function VisaClassifications() {
  const [active, setActive] = useState(categories[0]);

  return (
    <section id="visa-categories" aria-labelledby="visa-classifications-title" className="scroll-mt-24 bg-white py-10 sm:py-16">
      <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
        <h2 id="visa-classifications-title" className="text-3xl leading-tight tracking-tight text-[#142a49] sm:text-5xl">What agents can help with</h2>
        <p className="mt-2 max-w-2xl text-sm text-[#52647b] sm:text-base">
          Pick a purpose, choose a country, pay the pass, and connect with trusted verified agents. VISAIGO does not sell visas or list visa fees.
        </p>
        <div role="group" aria-label="Visa categories" className="mt-5 grid grid-cols-2 gap-2 rounded-[15px] bg-[#edf3fc] p-1.5 sm:mt-7 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={active.id === category.id}
              aria-controls="visa-classifications-panel"
              onClick={() => setActive(category)}
              className={`flex min-h-12 cursor-pointer items-center justify-center gap-1.5 rounded-[12px] px-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0847BA] ${active.id === category.id
                ? 'bg-[#0847BA] text-white shadow-sm hover:bg-[#06358e]'
                : 'text-[#24456c] hover:bg-[#d4e4fc] hover:text-[#083d94]'}`}
            >
              <category.icon aria-hidden="true" className="size-4 shrink-0 sm:size-[18px]" />
              <span className="truncate">{category.label}</span>
            </button>
          ))}
        </div>

        <div id="visa-classifications-panel" aria-live="polite" className="mt-3 overflow-hidden rounded-[15px] border border-[#deE8f5] bg-linear-to-br from-white to-[#f3f7fd] shadow-[inset_0_1px_0_#fff,0_12px_34px_-23px_rgba(18,43,79,0.4)]">
          <div key={active.id} className="grid gap-4 p-3.5 [@media(prefers-reduced-motion:no-preference)]:animate-[fadeInUp_280ms_ease-out_both] sm:gap-6 sm:p-5 md:grid-cols-[minmax(0,1fr)_minmax(230px,38%)] lg:gap-10 lg:p-7">
            <div className="px-1 py-1 sm:px-3 sm:py-2">
              <ul aria-label="Visa pathways" className="mb-3 flex flex-wrap gap-1.5">
                {active.pathways.map((pathway) => (
                  <li key={pathway} className="rounded-full bg-[#e7f0ff] px-2.5 py-1 text-xs font-semibold text-[#17467f]">{pathway}</li>
                ))}
              </ul>
              <h3 className="text-2xl leading-tight font-semibold tracking-tight text-[#142a49] sm:text-4xl">{active.title}</h3>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#465b76] sm:text-base">{active.description}</p>
              <h4 className="mt-4 text-sm font-semibold text-[#142a49]">What to prepare</h4>
              <ul className="mt-2 space-y-1.5">
                {active.points.map((point) => (
                  <li key={point} className="flex items-start gap-2 text-sm text-[#344e70]">
                    <Check aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#0847BA]" /> {point}
                  </li>
                ))}
              </ul>
              <Link to={`/destinations?visa=${active.id}`} className="btn-brand-blue mt-5 inline-flex min-h-11 items-center gap-2 rounded-[15px] px-4 text-sm font-semibold">
                Explore destinations <ArrowUpRight aria-hidden="true" className="size-4" />
              </Link>
            </div>
            <div className="relative h-36 overflow-hidden rounded-[12px] bg-[#e6eef9] sm:h-48 md:h-auto md:min-h-60">
              <img src={active.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[center_42%]" />
              <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-[#071936]/35 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
