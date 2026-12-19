import { useState } from 'react';
import { Plus, X } from 'lucide-react';

const questions = [
  { id: 'start', question: 'Where do I start?', answer: 'Select a country on Destinations, pay the country pass, and unlock trusted verified agents for that destination. VISAIGO does not provide visas.' },
  { id: 'passport', question: 'How do I verify my passport?', answer: 'Sign in to your customer dashboard and submit your passport details. A Verified Traveler badge helps agents trust you when you chat after unlock.' },
  { id: 'access', question: 'How do I meet agents?', answer: 'Choose a country, pay the country pass, then browse trusted verified agents for that country and open in-app chat while the pass is active.' },
  { id: 'fees', question: 'Do you show visa fees?', answer: 'No. VISAIGO does not publish visa or embassy fees. The country pass is a platform fee to unlock agents — any visa pricing comes from the agent you choose in chat.' },
  { id: 'specialists', question: 'Can I contact agents for other travel needs?', answer: 'Yes — student loan, passport, flight ticket, legal advisor, and visa verifier directories are free for customers. Only country visa consultants unlock with a country pass.' },
  { id: 'assistant', question: 'What does the AI Assistant help with?', answer: 'It explains how VISAIGO works: select a country, pay the pass, and connect with verified agents. It does not list visa fees or replace agent advice.' },
];

export default function VisaFaq() {
  const [open, setOpen] = useState(questions[0].id);

  return (
    <section id="faq" aria-labelledby="faq-title" className="scroll-mt-24 bg-linear-to-br from-[#f7f9fd] to-[#eaf0f8] py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
        <h2 id="faq-title" className="text-center text-[clamp(1.9rem,4.5vw,3rem)] leading-tight font-semibold tracking-tight text-[#142a49]">Frequently Asked Questions</h2>
        <div className="mt-6 w-full space-y-2 sm:mt-8">
          {questions.map(({ id, question, answer }, index) => {
            const expanded = open === id;
            return (
              <div key={id} className={`rounded-[22px] border transition-shadow ${expanded
                ? 'border-transparent bg-[linear-gradient(#fff,#fff)_padding-box,linear-gradient(110deg,#c9b8ff,#89b8fb)_border-box] shadow-[0_4px_10px_rgba(31,62,103,.1),0_14px_30px_-12px_rgba(31,62,103,.35)]'
                : 'border-white/80 bg-white/65 hover:bg-white/90'}`}>
                <h3>
                  <button type="button" id={`faq-question-${id}`} aria-expanded={expanded} aria-controls={`faq-answer-${id}`} onClick={() => setOpen(expanded ? null : id)} className="flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-[21px] px-3 py-2.5 text-left text-[15px] leading-snug font-semibold text-[#142a49] hover:text-[#0847BA] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#0847BA] sm:min-h-16 sm:gap-4 sm:px-4 sm:text-base">
                    <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-[8px] bg-[#edf2f9] text-[11px] font-semibold tabular-nums text-[#52647b]">{index + 1}</span>
                    <span className="min-w-0 flex-1">{question}</span>
                    <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-full border ${expanded ? 'border-[#d2dff6] bg-white text-[#243e63]' : 'border-[#102647] bg-[#102647] text-white'}`}>
                      {expanded ? <X className="size-4" /> : <Plus className="size-4" />}
                    </span>
                  </button>
                </h3>
                <div id={`faq-answer-${id}`} aria-labelledby={`faq-question-${id}`} hidden={!expanded} className="max-w-3xl pr-11 pb-4 pl-12 text-sm leading-relaxed text-[#465b76] motion-safe:animate-[fadeInUp_220ms_ease-out_both] sm:pr-8 sm:pb-5 sm:pl-14 sm:text-base">
                  {answer}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
