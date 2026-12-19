import { useState } from 'react';
import { ArrowUpRight, ChevronRight, Clock, Quote } from 'lucide-react';
import { Link } from 'react-router-dom';
import CountryFlag from './CountryFlag';
import { VISA_CASE_STUDIES } from '../data/visaExtras';

const categories = {
  All: 'All stories',
  Tourist: 'Visitor',
  Student: 'Student',
  Work: 'Work',
  Residency: 'Residency',
  Business: 'Business',
  Transit: 'Transit',
};

export default function ApprovalStories({ countries }) {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(VISA_CASE_STUDIES[0].id);
  const stories = VISA_CASE_STUDIES.filter(({ category }) => filter === 'All' || filter === category);
  const story = stories.find(({ id }) => id === selected) || stories[0];
  const destination = countries.find(({ iso2 }) => iso2?.toLowerCase() === story.iso2.toLowerCase());
  const destinationUrl = destination ? `/customer/country/${destination.id}` : '/destinations';

  return (
    <section id="case-studies" aria-labelledby="approval-stories-title" className="scroll-mt-24 bg-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
        <header className="max-w-2xl">
          <p className="text-sm font-semibold text-[#0847BA]">Example visa journeys</p>
          <h2 id="approval-stories-title" className="mt-2 text-3xl font-semibold tracking-tight text-[#142a49] sm:text-5xl">Visa Approval Stories</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#465b76] sm:text-base">Browse sample journeys by visa type, from the traveler’s situation to the outcome.</p>
        </header>

        <div role="group" aria-label="Filter stories by visa type" className="mt-5 flex flex-wrap gap-2">
          {Object.entries(categories).map(([id, label]) => (
            <button key={id} type="button" aria-pressed={filter === id} onClick={() => { setFilter(id); setSelected(null); }} className="min-h-11 cursor-pointer rounded-[12px] border border-[#dbe7f7] bg-white px-3.5 text-sm font-semibold text-[#24456c] hover:bg-blue-50 aria-pressed:border-[#0847BA] aria-pressed:bg-[#0847BA] aria-pressed:text-white">
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid items-start gap-3 md:grid-cols-[180px_minmax(0,1fr)] md:gap-4 xl:grid-cols-[200px_minmax(0,1fr)]">
          <ul aria-label="Choose an approval story" className="grid grid-cols-2 gap-1.5 rounded-[15px] border border-[#e0eaf7] bg-white/85 p-1.5 md:grid-cols-1">
            {stories.map((item) => (
              <li key={item.id} className="min-w-0">
                <button type="button" aria-pressed={story.id === item.id} aria-controls="approval-story-detail" onClick={() => setSelected(item.id)} className="group flex min-h-12 w-full cursor-pointer items-center gap-2 rounded-[10px] border border-transparent px-2 py-1.5 text-left transition-colors hover:bg-blue-50 aria-pressed:border-[#d7e6fb] aria-pressed:bg-[#eaf2ff]">
                  <span aria-hidden="true" className="flex shrink-0"><CountryFlag iso2={item.iso2} alt={item.destination} size="xs" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs leading-tight font-semibold text-[#142a49] sm:text-sm">{item.destination}</span>
                    <span className="mt-0.5 block text-[11px] text-[#52647b]">{categories[item.category]}</span>
                  </span>
                  <ChevronRight aria-hidden="true" className="hidden size-3.5 shrink-0 text-[#0847BA] opacity-0 transition-opacity group-hover:opacity-100 group-aria-pressed:opacity-100 md:block" />
                </button>
              </li>
            ))}
          </ul>

          <article id="approval-story-detail" aria-live="polite" className="min-w-0 rounded-[15px] border border-[#dce8f8] bg-white p-2.5 shadow-[inset_0_1px_1px_#fff,0_15px_35px_-22px_rgba(15,51,105,.42)] sm:p-3">
            <div key={story.id} className="grid min-h-[324px] gap-4 motion-safe:animate-[fadeInUp_260ms_ease-out_both] lg:grid-cols-[minmax(210px,26%)_minmax(0,1fr)] lg:gap-0">
              <div className="flex flex-col justify-between rounded-[12px] bg-linear-to-br from-[#163e75] to-[#0b2348] p-4 text-white sm:p-5">
                <div>
                  <div className="flex min-w-0 items-center gap-3">
                    <img src={story.avatar} alt="" width="64" height="64" loading="lazy" className="size-12 shrink-0 rounded-[12px] border border-white/25 object-cover xl:size-14" />
                    <div className="min-w-0">
                      <h3 className="text-lg leading-tight font-semibold text-white xl:text-xl">{story.applicant}</h3>
                      <p className="mt-1 text-xs text-blue-100">{story.origin}</p>
                    </div>
                  </div>
                  <p className="mt-4 inline-flex items-center gap-2 rounded-[9px] bg-white/12 px-2.5 py-1.5 text-xs font-semibold">
                    <span aria-hidden="true"><CountryFlag iso2={story.iso2} alt={story.destination} size="xs" /></span>
                    {story.destination}
                  </p>
                </div>
                <dl className="mt-4 grid gap-3 border-t border-white/20 pt-3 sm:grid-cols-2 lg:grid-cols-1">
                  <div>
                    <dt className="text-xs font-medium text-blue-200">Visa type</dt>
                    <dd className="mt-1 text-sm font-semibold">{story.visaType}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-medium text-blue-200">Example timeline</dt>
                    <dd className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold"><Clock aria-hidden="true" className="size-4 shrink-0 text-blue-200" /> {story.timeline}</dd>
                  </div>
                </dl>
              </div>
              <div className="flex min-w-0 flex-col px-2.5 pb-2.5 sm:px-5 lg:px-8 lg:py-6">
                <blockquote className="flex flex-1 flex-col justify-center gap-2.5 text-lg leading-relaxed text-[#203c62] sm:text-xl xl:text-2xl">
                  <Quote aria-hidden="true" className="size-7 text-[#0847BA] sm:size-8" />
                  <p>“{story.quote}”</p>
                </blockquote>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e7eef8] pt-4">
                  <p className="text-xs leading-relaxed text-[#52647b]">Illustrative case. Outcomes and timelines vary.</p>
                  <Link to={destinationUrl} className="btn-brand-blue inline-flex min-h-11 items-center gap-2 rounded-[12px] px-3.5 text-sm font-semibold">
                    Explore {story.destination} <ArrowUpRight aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
