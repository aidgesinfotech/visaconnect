import { ArrowRight, Globe2, MessageCircle, ShieldCheck, UserRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDemo } from '../context/DemoContext';

const steps = [
  { icon: UserRound, title: 'Create your account', description: 'Sign up so you can unlock destinations and chat with agents securely.', color: 'bg-[#e8f1ff] text-[#0847BA]' },
  { icon: ShieldCheck, title: 'Verify your passport', description: 'Add your passport details so agents see a Verified Traveler badge when you connect.', color: 'bg-[#e8f5f0] text-[#176b54]' },
  { icon: Globe2, title: 'Select a country & pay', description: 'Pick your destination and pay the country pass fee to unlock trusted agents for that country.', color: 'bg-[#fff2e2] text-[#925208]' },
  { icon: MessageCircle, title: 'Chat with verified agents', description: 'Compare independent agents for that country and message them in-app while your pass is active.', color: 'bg-[#f0ebff] text-[#614391]' },
];

export default function CustomerHowItWorks() {
  const { activeCustomer } = useDemo();

  return (
    <section id="how-it-works" aria-labelledby="customer-journey-title" className="scroll-mt-24 bg-linear-to-b from-[#f4f8ff] to-white py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#0847BA]">How It Works</p>
          <h2 id="customer-journey-title" className="mt-2 text-3xl leading-tight font-semibold tracking-tight text-[#142a49] sm:text-5xl">Country → pay → trusted agents.</h2>
        </header>

        <ol className="mt-7 grid gap-3 sm:mt-9 sm:grid-cols-2 sm:gap-4 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, description, color }, index) => (
            <li key={title} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 rounded-[15px] border border-[#dee8f7] bg-white p-4 shadow-[inset_0_1px_0_#fff,0_9px_22px_-16px_rgba(16,52,102,0.35)] sm:block sm:p-5">
              <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-[12px] ${color}`}>
                <Icon className="size-5" />
              </span>
              <div className="min-w-0 sm:mt-4">
                <p className="text-xs font-semibold text-[#0847BA]">Step {index + 1}</p>
                <h3 className="mt-1 text-base leading-tight font-semibold text-[#142a49] sm:text-lg">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#465b76]">{description}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-6 flex flex-wrap justify-center gap-2.5 sm:mt-8">
          <Link to="/customer" className="btn-brand-blue inline-flex min-h-11 items-center gap-2 rounded-[15px] px-4 text-sm font-semibold">
            {activeCustomer ? 'Open dashboard' : 'Get started'} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link to="/destinations" className="inline-flex min-h-11 items-center rounded-[15px] border border-[#d5e4f7] bg-white px-4 text-sm font-semibold text-[#0847BA] hover:bg-blue-50">Browse destinations</Link>
        </div>
      </div>
    </section>
  );
}
