import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { useDemo } from '../context/DemoContext';

const styles = {
  success: { Icon: CircleCheck, colors: 'border-[#aee8ca] bg-[#d3f8e2] text-[#165943]', bar: 'bg-[#37966b]' },
  warning: { Icon: TriangleAlert, colors: 'border-[#efd580] bg-[#fff0ae] text-[#6a4908]', bar: 'bg-[#b48418]' },
  error: { Icon: CircleAlert, colors: 'border-[#f2b7be] bg-[#ffe0e4] text-[#852833]', bar: 'bg-[#cd5967]' },
  info: { Icon: Info, colors: 'border-[#bfd6f8] bg-[#e2edff] text-[#1e4e88]', bar: 'bg-[#548bd5]' },
};

function Toast({ toast, onDismiss }) {
  const { id, message, type } = toast;
  const { Icon, colors, bar } = styles[type] || styles.info;
  const urgent = type === 'warning' || type === 'error';
  const duration = urgent ? 6000 : 4000;

  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(id), duration);
    return () => window.clearTimeout(timer);
  }, [duration, id, onDismiss]);

  return (
    <div className={`pointer-events-auto relative overflow-hidden rounded-[12px] border shadow-[0_8px_20px_-13px_rgba(15,40,74,.35)] ${colors}`}>
      <div className="flex min-h-12 items-center gap-2.5 py-2 pr-1.5 pl-3.5">
        <div role={urgent ? 'alert' : 'status'} className="flex min-w-0 flex-1 items-start gap-2.5">
          <Icon aria-hidden="true" className="size-5 shrink-0" />
          <p className="min-w-0 text-sm leading-snug font-semibold break-words">{message}</p>
        </div>
        <button type="button" aria-label="Dismiss notification" onClick={() => onDismiss(id)} className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-md hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-current">
          <X aria-hidden="true" className="size-4" />
        </button>
      </div>
      <div aria-hidden="true" style={{ animationDuration: `${duration}ms` }} className={`visaigo-toast-progress absolute inset-x-0 bottom-0 h-[3px] ${bar}`} />
    </div>
  );
}

export default function ToastBanner() {
  const { toasts, dismissToast } = useDemo();
  const { pathname } = useLocation();
  const isPortal = ['/customer', '/customer/visa-verifications'].includes(pathname) || ['/agent', '/admin'].some((prefix) => pathname.startsWith(prefix));
  const hasBottomBar = pathname !== '/customer' && !['/agent', '/admin', '/assistant'].some((prefix) => pathname.startsWith(prefix));
  if (!toasts.length) return null;

  return (
    <div className={`pointer-events-none fixed inset-x-3 z-[60] flex flex-col gap-1.5 sm:right-4 sm:left-auto sm:w-[340px] ${isPortal ? 'bottom-[calc(76px+env(safe-area-inset-bottom,0px))] lg:bottom-4' : hasBottomBar ? 'bottom-[calc(76px+env(safe-area-inset-bottom,0px))] md:bottom-4' : 'bottom-[calc(12px+env(safe-area-inset-bottom,0px))]'}`}>
      {toasts.map((toast) => <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />)}
    </div>
  );
}
