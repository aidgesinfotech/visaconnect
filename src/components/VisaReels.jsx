import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from 'lucide-react';

const reels = [1, 2, 3, 4];

export default function VisaReels() {
  const track = useRef(null);
  const [audible, setAudible] = useState(null);
  const [current, setCurrent] = useState(0);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const rail = track.current;
    if (!rail) return;
    function update() {
      const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
      setCurrent(Math.round(rail.scrollLeft / step));
      setAtEnd(rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2);
    }
    const resize = new ResizeObserver(update);
    resize.observe(rail);
    rail.addEventListener('scroll', update, { passive: true });
    const visibility = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const video = entry.target;
        if (entry.intersectionRatio >= 0.55) {
          video.play().catch(() => {});
        } else {
          video.pause();
          video.muted = true;
          setAudible((current) => current === Number(video.dataset.reel) ? null : current);
        }
      }
    }, { threshold: [0.55] });
    rail.querySelectorAll('video').forEach((video) => visibility.observe(video));
    return () => {
      resize.disconnect();
      visibility.disconnect();
      rail.removeEventListener('scroll', update);
    };
  }, []);

  function goTo(index) {
    const rail = track.current;
    const card = rail.children[index];
    if (!card) return;
    rail.scrollTo({
      left: card.offsetLeft - rail.children[0].offsetLeft,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    });
  }

  function toggleSound(reel) {
    const next = audible === reel ? null : reel;
    const videos = [...track.current.querySelectorAll('video')];
    videos.forEach((video) => { video.muted = true; });
    const selected = videos.find((video) => Number(video.dataset.reel) === next);
    if (selected) {
      selected.muted = false;
      selected.play().catch(() => {});
    }
    setAudible(next);
  }

  const arrow = 'grid size-11 cursor-pointer place-items-center rounded-[12px] border border-[#d5e4f7] bg-white text-[#0847BA] shadow-[inset_0_1px_1px_#fff] hover:bg-blue-50 disabled:cursor-default disabled:opacity-40';

  return (
    <section id="specialist-reels" aria-labelledby="specialist-reels-title" className="scroll-mt-24 bg-white py-10 sm:py-14">
      <div className="mx-auto w-full max-w-[1440px] px-[15px] md:px-[30px]">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold text-[#0847BA]">Visa Stories</p>
          <h2 id="specialist-reels-title" className="mt-2 text-3xl leading-tight font-semibold tracking-tight text-[#142a49] sm:text-5xl">Your visa journey in short clips</h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#465b76] sm:text-base">Watch four short videos from VISAIGO. Swipe to explore on mobile, and turn on sound for the reel you want to hear.</p>
        </header>
        <div
          ref={track}
          className="relative mt-6 grid w-full auto-cols-[100%] grid-flow-col gap-3 overflow-x-auto overscroll-x-contain rounded-[30px] [scrollbar-width:none] snap-x snap-mandatory sm:auto-cols-[calc((100%-12px)/2)] lg:auto-cols-[calc((100%-36px)/4)]"
          role="group"
          aria-label="Visa reel carousel"
          tabIndex={0}
        >
          {reels.map((reel) => (
            <div key={reel} className="group relative aspect-[9/16] min-w-0 snap-start overflow-hidden rounded-[30px] bg-[#102345]">
              <video
                src={`/reels/${reel}.mp4`}
                poster={`/reels/${reel}.webp`}
                preload="none"
                autoPlay
                muted={audible !== reel}
                loop
                playsInline
                data-reel={reel}
                aria-label={`Visa reel ${reel}`}
                className="block h-full w-full object-contain"
              />
              <button type="button" aria-label={`${audible === reel ? 'Mute' : 'Unmute'} reel ${reel}`} onClick={() => toggleSound(reel)} className="absolute bottom-3 left-3 grid size-11 cursor-pointer place-items-center rounded-full border border-white/40 bg-[#081a37]/85 text-white shadow-lg backdrop-blur-sm transition-opacity hover:bg-[#0847BA] [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                {audible === reel ? <Volume2 aria-hidden="true" className="size-5" /> : <VolumeX aria-hidden="true" className="size-5" />}
              </button>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-center gap-3 lg:hidden" aria-label="Reel navigation" role="group">
          <button className={arrow} type="button" aria-label="Previous reel" disabled={current === 0} onClick={() => goTo(current - 1)}><ChevronLeft aria-hidden="true" className="size-5" /></button>
          <div className="flex items-center sm:hidden">
            {reels.map((reel, index) => (
              <button key={reel} type="button" aria-label={`Go to reel ${reel}`} aria-current={index === current ? 'true' : undefined} onClick={() => goTo(index)} className="group grid size-9 cursor-pointer place-items-center">
                <span aria-hidden="true" className="size-2 rounded-full bg-[#a9bfdc] transition-all group-aria-current:w-5 group-aria-current:bg-[#0847BA]" />
              </button>
            ))}
          </div>
          <button className={arrow} type="button" aria-label="Next reel" disabled={atEnd} onClick={() => goTo(current + 1)}><ChevronRight aria-hidden="true" className="size-5" /></button>
        </div>
      </div>
    </section>
  );
}
