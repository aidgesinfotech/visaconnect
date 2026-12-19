import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowLeft, ArrowRight, Bookmark, Download, FileText, Globe2, Laptop, Smartphone } from 'lucide-react';
import { getInstallPrompt, requestInstall, subscribeToInstallPrompt } from '../utils/webAppInstall';

const platforms = {
  android: {
    label: 'Android',
    browser: 'Google Chrome',
    icon: Smartphone,
    steps: [
      ['Open VISAIGO in Chrome', 'Visit this page in Chrome on your Android phone or tablet.'],
      ['Add VISAIGO to your home screen', 'In the Chrome menu, choose Add to home screen, then Install.'],
      ['Launch VISAIGO', 'Tap the VISAIGO icon to open the app and sign in.'],
    ],
    help: 'https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en',
  },
  ios: {
    label: 'iPhone / iPad',
    browser: 'Safari',
    icon: Smartphone,
    steps: [
      ['Open VISAIGO in Safari', 'Visit this page in Safari on your iPhone or iPad.'],
      ['Add to Home Screen', 'Open the Share menu and select Add to Home Screen.'],
      ['Open as a web app', 'Turn on Open as Web App if shown, then tap Add. Launch VISAIGO from your home screen.'],
    ],
    help: 'https://support.apple.com/guide/iphone/open-as-web-app-iphea86e5236/ios',
  },
  desktop: {
    label: 'Desktop',
    browser: 'Chrome or Edge',
    icon: Laptop,
    steps: [
      ['Open VISAIGO in Chrome or Edge', 'Visit this page on your computer.'],
      ['Install the site', 'In Chrome, open Cast, save, and share and select Install page as app. In Edge, open Apps and choose Install this site as an app.'],
      ['Open the installed app', 'Find VISAIGO in your app launcher or use the shortcut created by your browser.'],
    ],
    help: 'https://support.google.com/chrome/answer/9658361?hl=en',
  },
};

function currentPlatform() {
  const { userAgent, maxTouchPoints } = navigator;
  if (/iPhone|iPad|iPod/i.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1)) return 'ios';
  return /Android/i.test(userAgent) ? 'android' : 'desktop';
}

function DevicePreview() {
  return (
    <div aria-hidden="true" className="group relative isolate grid min-h-[366px] place-items-center overflow-hidden rounded-[26px] border border-[#597db6]/35 bg-[#0b2451] px-4 py-6 shadow-[0_24px_44px_-32px_#123a79bb] sm:min-h-[436px]">
      <img src="/images/countries/canada.jpg" alt="" className="pointer-events-none absolute inset-0 -z-20 size-full object-cover object-center opacity-40" />
      <div className="absolute inset-0 -z-10 bg-linear-to-br from-[#133e81]/70 via-[#102d65]/35 to-[#071b3e]" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_62%_28%,#75b5ff7a,transparent_65%)]" />
      <div className="pointer-events-none absolute size-80 rounded-full border border-[#c8e4ff]/25 sm:size-99" />
      <div className="pointer-events-none absolute size-65 rounded-full border border-[#c8e4ff]/25 sm:size-81" />

      <div className="relative z-10 w-[174px] rotate-[-8deg] rounded-[26px] border border-[#98bde6]/60 bg-[#122744] p-[5px] shadow-[10px_25px_44px_#06132fbf,inset_0_1px_2px_#cadfff50] motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:rotate-[-4deg] sm:w-[204px] sm:rounded-[30px]">
        <div className="overflow-hidden rounded-[21px] bg-[#f5f8ff] sm:rounded-[25px]">
          <div className="flex items-center justify-between bg-white px-3 pt-2 pb-2">
            <img src="/logo.png" alt="" className="h-6 w-auto max-w-20 object-contain object-left sm:h-7" />
            <span className="grid size-6 place-items-center rounded-lg bg-[#e9f2ff] text-[#0847BA]"><Globe2 className="size-3.5" /></span>
          </div>
          <div className="px-2.5 pt-2.5 pb-3">
            <p className="text-[13px] leading-tight font-semibold tracking-tight text-[#142a49] sm:text-[15px]">Explore destinations</p>
            <div className="relative isolate mt-2 flex h-[108px] items-end overflow-hidden rounded-xl bg-[#153565] p-2 text-white sm:h-[136px] sm:p-2.5">
              <img src="/images/countries/canada.jpg" alt="" className="absolute inset-0 -z-20 size-full object-cover" />
              <div className="absolute inset-0 -z-10 bg-linear-to-t from-[#081f44] via-[#081f44]/30 to-transparent" />
              <div className="flex items-center gap-1.5 text-[12px] font-semibold sm:text-sm"><img src="/flags/ca.svg" alt="" className="h-3 w-4 rounded-[2px] object-cover" /> Canada</div>
            </div>
            <div className="mt-2.5 space-y-1.5 text-[10px] font-semibold text-[#28466e] sm:text-[11px]">
              <div className="flex items-center gap-1.5 rounded-lg border border-[#e0ebfb] bg-white px-2 py-1.5"><Bookmark className="size-3 text-[#0847BA]" /> Saved destinations</div>
              <div className="flex items-center gap-1.5 rounded-lg border border-[#e0ebfb] bg-white px-2 py-1.5"><FileText className="size-3 text-[#0847BA]" /> Visa applications</div>
            </div>
            <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-[#b7c9e3]" />
          </div>
        </div>
      </div>
      <div className="absolute top-[12%] right-[5%] z-20 flex items-center gap-1.5 rounded-xl border border-white/40 bg-white/95 p-1.5 text-[#142a49] shadow-[0_12px_26px_#06153650] sm:right-[7%] sm:gap-2 sm:p-2">
        <img src="/app-icon-192.png" alt="" width="192" height="192" className="size-7 rounded-lg ring-1 ring-[#d6e6fa] sm:size-9" />
        <span className="pr-1 text-[10px] leading-tight font-semibold sm:text-xs">VISAIGO<br /><span className="font-medium text-[#52647b]">Web app</span></span>
      </div>
      <div className="absolute bottom-[10%] left-[5%] z-20 flex items-center gap-1.5 rounded-xl border border-white/35 bg-[#16396c]/85 p-1.5 text-white shadow-[0_12px_26px_#06153660] backdrop-blur-sm sm:left-[7%] sm:gap-2 sm:p-2">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-white/15 sm:size-9"><Download className="size-3.5 sm:size-4" /></span>
        <span className="pr-1 text-[10px] font-semibold sm:text-xs">Home screen<br />shortcut</span>
      </div>
    </div>
  );
}

export default function HowToDownloadPage() {
  const [platform, setPlatform] = useState(currentPlatform);
  const [installed, setInstalled] = useState(() => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true);
  const [installing, setInstalling] = useState(false);
  const prompt = useSyncExternalStore(subscribeToInstallPrompt, getInstallPrompt);
  const guide = platforms[platform];

  function focusGuide() {
    const section = document.getElementById('install-guide');
    section?.scrollIntoView();
    section?.focus({ preventScroll: true });
  }

  async function install() {
    setInstalling(true);
    try {
      if (await requestInstall(prompt)) setInstalled(true);
      else focusGuide();
    } catch {
      focusGuide();
    } finally {
      setInstalling(false);
    }
  }

  const primary = 'btn-brand-blue inline-flex min-h-12 items-center justify-center gap-2 rounded-[14px] px-5 text-sm font-semibold shadow-[inset_0_1px_2px_#ffffff45,0_8px_18px_#134ca633] disabled:opacity-60 sm:px-6';

  return (
    <div className="bg-[#f3f7fc] pb-20 sm:pb-16">
      <section className="border-b border-[#e5edf9] bg-linear-to-b from-[#0b2f6b] via-[#0847BA] to-[#f0f6ff]">
        <div className="mx-auto w-full max-w-[1280px] px-4 pt-24 pb-8 sm:px-8 sm:pt-28 lg:pb-14">
          <Link to="/" className="inline-flex min-h-10 items-center gap-2 rounded-2xl border border-white/70 bg-white/80 px-3.5 text-sm font-semibold text-[#142a49] shadow-[0_12px_32px_-16px_rgba(8,40,96,.45)] backdrop-blur-2xl transition hover:bg-white">
            <ArrowLeft aria-hidden="true" className="size-4 text-[#0847BA]" /> Back to home
          </Link>
          <div className="mt-4 grid items-center gap-7 lg:mt-6 lg:grid-cols-[1.1fr_1fr] lg:gap-12">
            <div>
              <h1 className="max-w-xl text-[clamp(2.5rem,6vw,4.85rem)] leading-[1.02] font-semibold tracking-[-0.055em] text-white">
                Take <span className="text-[#FE9203]">VISAIGO</span> with you.
              </h1>
              <p className="mt-4 max-w-md text-base leading-relaxed text-blue-100 sm:text-lg">
                Install the web app to open your visa workspace straight from your home screen or desktop.
              </p>
              <div className="mt-6 flex flex-wrap gap-2.5">
                {installed ? (
                  <Link to="/customer" className={primary}>Open customer portal <ArrowRight aria-hidden="true" className="size-4" /></Link>
                ) : prompt || installing ? (
                  <button type="button" onClick={install} disabled={installing} className={`${primary} cursor-pointer`}>
                    <Download aria-hidden="true" className="size-4" /> {installing ? 'Opening install prompt…' : 'Install VISAIGO'}
                  </button>
                ) : (
                  <a href="#install-guide" className={primary}><Download aria-hidden="true" className="size-4" /> How to install <ArrowDown aria-hidden="true" className="size-3.5" /></a>
                )}
                {!installed && <Link to="/customer" className="inline-flex min-h-12 items-center gap-2 rounded-[14px] border border-white/25 bg-white/10 px-4 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/20">
                  Open in browser <ArrowRight aria-hidden="true" className="size-4" />
                </Link>}
              </div>
            </div>
            <DevicePreview />
          </div>
        </div>
      </section>

      <section id="install-guide" tabIndex={-1} aria-labelledby="install-guide-title" className="mx-auto max-w-[1280px] scroll-mt-24 px-4 pt-9 outline-none sm:px-8 lg:pt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 id="install-guide-title" className="text-2xl font-semibold tracking-tight text-[#142a49] sm:text-3xl">Install on your device</h2>
          <div role="group" aria-label="Device" className="grid w-full grid-cols-3 gap-1 rounded-xl border border-[#e1eafa] bg-[#f4f8fe] p-1 sm:w-auto">
            {Object.entries(platforms).map(([id, { label, icon: Icon }]) => (
              <button key={id} type="button" aria-pressed={platform === id} onClick={() => setPlatform(id)} className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-1.5 text-xs font-semibold text-[#36577f] hover:bg-white aria-pressed:bg-[#0847BA] aria-pressed:text-white sm:px-3 sm:text-sm">
                <Icon aria-hidden="true" className="hidden size-4 shrink-0 sm:block" /> {label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 overflow-hidden rounded-2xl border border-[#dfebfc] bg-white shadow-[0_10px_30px_-24px_#1c4c8c80]">
          <p className="border-b border-[#e5edf9] bg-[#f7faff] px-4 py-3 text-sm font-semibold text-[#344f76] sm:px-5">Using {guide.browser}</p>
          <ol className="grid divide-y divide-[#e5edf9] lg:grid-cols-3 lg:divide-x lg:divide-y-0" aria-live="polite">
            {guide.steps.map(([title, description], index) => (
              <li key={title} className="flex gap-3 p-4 sm:p-5">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#eaf2ff] text-sm font-semibold text-[#0847BA]">{index + 1}</span>
                <div>
                  <h3 className="font-semibold text-[#142a49]">{title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-[#52647b]">{description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <a href={guide.help} className="mt-3 inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-[#0847BA] hover:underline">
          Browser help <ArrowRight aria-hidden="true" className="size-4" />
        </a>
      </section>
    </div>
  );
}
