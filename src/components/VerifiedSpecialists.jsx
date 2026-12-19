import { useEffect, useRef, useState } from 'react';
import { ArrowRight, FileCheck2, GraduationCap, Plane, Scale, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import './VerifiedSpecialists.css';

const specialistTypes = [
  {
    type: 'student_loan',
    title: 'Student Loans',
    description: 'Compare overseas study loans and get help preparing your paperwork.',
    image: 'student-loans',
    action: 'Compare loan options',
    url: '/student-loan-agents',
    icon: GraduationCap,
  },
  {
    type: 'passport',
    title: 'Passport Assistance',
    description: 'Get help with new passports, renewals, Tatkal, and police clearance.',
    image: 'passport',
    action: 'Find passport help',
    url: '/passport-agents',
    icon: ShieldCheck,
  },
  {
    type: 'flight_ticket',
    title: 'Flight Tickets',
    description: 'Explore student fares, international routes, and flexible flight booking options.',
    image: 'flights',
    action: 'Find flight specialists',
    url: '/flight-ticket-agents',
    icon: Plane,
  },
  {
    type: 'visa_verifier',
    title: 'Visa Verification',
    description: 'Submit visa documents for review and receive feedback in your dashboard.',
    image: 'visa-review',
    action: 'Find a visa verifier',
    url: '/visa-verifiers',
    icon: FileCheck2,
  },
  {
    type: 'legal_advisor',
    title: 'Immigration Legal Advisors',
    description: 'Speak with an immigration advisor about visa refusals, appeals, or residency.',
    image: 'legal-advice',
    action: 'Find a legal advisor',
    url: '/legal-advisors',
    icon: Scale,
  },
];

export default function VerifiedSpecialists() {
  const railRef = useRef(null);
  const [center, setCenter] = useState(0);
  const lastInteraction = useRef(0);
  const drag = useRef(null);
  const dragged = useRef(false);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const count = specialistTypes.length;
    let settleTimer;
    let initialized = false;
    function normalizeScroll() {
      if (drag.current) return;
      const cycle = rail.children[count].offsetLeft - rail.children[0].offsetLeft;
      if (rail.scrollLeft >= cycle * 2 - 2) rail.scrollLeft -= cycle;
      else if (rail.scrollLeft < cycle - 2) rail.scrollLeft += cycle;
    }
    function updatePosition() {
      const [first, second] = rail.children;
      const step = second.offsetLeft - first.offsetLeft;
      const midpoint = rail.scrollLeft + rail.clientWidth / 2;
      const center = Math.max(0, Math.min(rail.children.length - 1, Math.round((midpoint - first.offsetLeft - first.offsetWidth / 2) / step)));
      setCenter(center % count);
    }
    function onScroll() {
      updatePosition();
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(normalizeScroll, 160);
    }
    const resizeObserver = new ResizeObserver(() => {
      if (!initialized) {
        rail.scrollLeft = rail.children[count].offsetLeft - rail.children[0].offsetLeft;
        initialized = true;
      }
      updatePosition();
    });
    resizeObserver.observe(rail);
    rail.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(settleTimer);
      resizeObserver.disconnect();
      rail.removeEventListener('scroll', onScroll);
    };
  }, []);

  function startDrag(event) {
    lastInteraction.current = Date.now();
    dragged.current = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag.current = { id: event.pointerId, x: event.clientX, scrollLeft: event.currentTarget.scrollLeft };
  }

  function dragSlider(event) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId || !(event.buttons & 1)) return;
    const distance = event.clientX - start.x;
    if (!dragged.current && Math.abs(distance) < 6) return;
    const rail = event.currentTarget;
    if (!dragged.current) {
      dragged.current = true;
      rail.dataset.dragging = 'true';
      rail.setPointerCapture(event.pointerId);
    }
    rail.scrollLeft = start.scrollLeft - distance;
  }

  function stopDrag(event) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    lastInteraction.current = Date.now();
    delete event.currentTarget.dataset.dragging;
  }

  useEffect(() => {
    const rail = railRef.current;
    const timer = window.setInterval(() => {
      const { top, bottom } = rail.getBoundingClientRect();
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || Date.now() - lastInteraction.current < 6000
        || document.hidden || bottom <= 0 || top >= window.innerHeight || rail.contains(document.activeElement)
        || (window.matchMedia('(hover: hover)').matches && rail.matches(':hover'))) return;
      const [first, second] = rail.children;
      rail.scrollBy({ left: second.offsetLeft - first.offsetLeft, behavior: 'smooth' });
    }, 5000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rail = railRef.current;
    if (!rail) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.dataset.revealed = 'true';
        observer.unobserve(entry.target);
      }
    }, { threshold: 0.16 });
    rail.querySelectorAll('article').forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="free-specialists" aria-labelledby="specialists-title" className="specialist-section relative isolate scroll-mt-24 overflow-hidden py-10 sm:py-16">
      <div aria-hidden="true" className="specialist-background pointer-events-none absolute inset-0 -z-10 text-[#0847BA]">
        <Plane className="specialist-float absolute top-[10%] right-[8%] size-12 -rotate-12 sm:size-20" strokeWidth={1} />
        <Scale className="specialist-float absolute top-[40%] -left-3 size-[70px] -rotate-12 sm:left-[1%] sm:size-24" strokeWidth={1} />
        <FileCheck2 className="specialist-float absolute right-[1%] -bottom-3 size-16 rotate-12 sm:right-[5%] sm:size-24" strokeWidth={1} />
        <GraduationCap className="specialist-float absolute -bottom-4 left-[22%] hidden size-20 -rotate-12 sm:block" strokeWidth={1} />
      </div>
      <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
        <div className="mb-4 sm:mb-6">
            <h2 id="specialists-title" className="text-3xl leading-[1.04] tracking-[-0.04em] text-[#142a49] sm:text-5xl">
              Verified <span className="text-[#0847BA]">Specialists</span>
            </h2>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-[#466080] sm:text-base">
              Find the right help, from funding your studies to getting your visa application reviewed.
            </p>
        </div>
        <div
          ref={railRef}
          className="specialist-slider"
          role="group"
          tabIndex={0}
          aria-label="Specialist categories"
          onPointerDown={startDrag}
          onPointerMove={dragSlider}
          onPointerUp={stopDrag}
          onPointerCancel={stopDrag}
          onLostPointerCapture={stopDrag}
          onPointerLeave={(event) => { if (!dragged.current) stopDrag(event); }}
          onDragStart={(event) => event.preventDefault()}
          onClickCapture={(event) => {
            if (!dragged.current || event.detail === 0) return;
            event.preventDefault();
            event.stopPropagation();
            dragged.current = false;
          }}
        >
          {[...specialistTypes, ...specialistTypes, ...specialistTypes].map(({ type, title, description, image, url, action, icon: Icon }, index) => {
            const copy = Math.floor(index / specialistTypes.length);
            const duplicate = copy !== 1;
            return (
              <article key={`${copy}-${type}`} aria-hidden={duplicate || undefined} data-centered={center === index % specialistTypes.length} className="specialist-card group flex min-w-0 snap-start flex-col rounded-[15px] p-3.5 sm:p-4">
                <div className="relative mb-4 h-36 overflow-hidden rounded-[12px] bg-blue-50 sm:h-40">
                  <img src={`/images/specialists/${image}.webp`} alt="" width="512" height="512" loading="lazy" decoding="async" className="h-full w-full object-cover object-[center_40%] transition-transform duration-500 motion-safe:group-hover:scale-105" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#0847BA]">
                    <span className="grid size-7 shrink-0 place-items-center rounded-[9px] bg-[#edf4ff]">
                      <Icon aria-hidden="true" className="size-4" />
                    </span>
                    {type === 'visa_verifier' ? 'Pay per application' : 'Free inquiry'}
                  </div>
                  <h3 className="text-xl leading-tight tracking-tight text-[#142a49] sm:text-2xl">{title}</h3>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#465b76] sm:text-sm">{description}</p>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#eaf0f8] pt-3">
                  <Link to={url} tabIndex={duplicate ? -1 : undefined} className="btn-brand-blue inline-flex min-h-11 items-center gap-2 rounded-[15px] px-3.5 text-xs font-semibold sm:text-sm">
                    {action} <ArrowRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
