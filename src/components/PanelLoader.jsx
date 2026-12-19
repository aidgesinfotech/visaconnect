export default function PanelLoader({ fullScreen = true, label = 'Loading workspace' }) {
  return (
    <div
      role="status"
      aria-label={label}
      className={fullScreen ? 'fixed inset-0 z-50 grid h-dvh w-dvw place-items-center bg-[#f8fbff]' : 'grid min-h-48 place-items-center'}
    >
      <span aria-hidden="true" className="grid size-[76px] place-items-center rounded-[24px] border border-[#dce9fc] bg-white shadow-[0_12px_30px_-16px_#0847ba70]">
        <span className="size-9 rounded-full border-[3px] border-[#e0ecff] border-t-[#0847BA] border-r-[#4292ef] motion-safe:animate-spin" />
      </span>
    </div>
  );
}
