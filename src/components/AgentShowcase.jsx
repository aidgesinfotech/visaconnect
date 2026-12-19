import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Film, Pencil, Plus, Trash2, UploadCloud, X } from 'lucide-react';

const actionButton = 'inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#dce7f6] bg-white px-3 text-sm font-semibold text-[#0847BA] hover:bg-[#edf4ff] disabled:cursor-default disabled:opacity-50';
const primaryButton = 'btn-brand-blue inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold disabled:cursor-default disabled:opacity-60';
const field = 'mt-1.5 min-h-11 w-full rounded-xl border border-[#d8e5f7] bg-[#f8fbff] px-3 py-2.5 text-base text-[#142a49] focus:border-[#0847BA] focus:outline-none sm:text-sm';

const postCategories = ['Case Story', 'Loan Sanction Story', 'Tatkal Update', 'Airfare Deal', 'Visa Case Study', 'Service Update'];

export default function AgentShowcase({ items, kind, uploadMedia, saveItem, deleteItem }) {
  const isPost = kind === 'post';
  const singular = isPost ? 'post' : 'video';
  const dialog = useRef(null);
  const [action, setAction] = useState(null);
  const [file, setFile] = useState(null);
  const [uploadedUrl, setUploadedUrl] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const deleting = action?.mode === 'delete';
  const editing = action?.mode === 'edit';

  function open(mode, item) {
    flushSync(() => {
      setAction({ mode, item });
      setFile(null);
      setUploadedUrl('');
      setError('');
    });
    dialog.current.showModal();
  }

  function chooseFile(event) {
    const next = event.target.files?.[0];
    setUploadedUrl('');
    if (next && (!/\.(mp4|webm|mov|jpe?g|png|webp)$/i.test(next.name) || next.size > 30 * 1024 * 1024)) {
      event.target.value = '';
      setFile(null);
      setError('Choose an MP4, WebM, MOV, JPG, PNG or WebP file up to 30 MB.');
      return;
    }
    setError('');
    setFile(next || null);
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const values = new FormData(event.currentTarget);
    const title = String(values.get('title') || '').trim();
    const description = String(values.get('description') || '').trim();
    if (!deleting && (!title || (isPost ? !description : !editing && !file))) {
      setError(isPost ? 'Enter a title and description.' : 'Enter a title and choose a video or cover image.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      if (deleting) {
        await deleteItem(action.item.id);
      } else {
        let mediaUrl = uploadedUrl;
        if (file && !mediaUrl) {
          const uploaded = await uploadMedia(file, isPost ? 'posts' : 'videos');
          mediaUrl = uploaded.url;
          setUploadedUrl(mediaUrl);
        }
        const content = isPost ? {
          title, description, category: values.get('category'),
          highlights: String(values.get('highlights') || ''),
          ...(mediaUrl ? { mediaUrl } : {}),
        } : {
          title, caption: String(values.get('caption') || '').trim(),
          ...(mediaUrl ? { videoUrl: mediaUrl } : {}),
        };
        await saveItem(action.item?.id, content);
      }
      dialog.current.close();
    } catch (failure) {
      setError(failure.message || 'Could not save this showcase.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section aria-labelledby="showcase-title" className="w-full overflow-hidden rounded-2xl border border-[#dce7f6] bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e1ebf8] bg-linear-to-br from-white to-[#edf4ff] p-4 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#e1edff] text-[#0847BA]"><Film aria-hidden="true" className="size-5" /></span>
          <div>
            <h2 id="showcase-title" className="text-xl font-semibold tracking-tight text-[#142a49]">{isPost ? 'Public posts' : 'Work showcase'}</h2>
            <p className="mt-0.5 text-sm text-[#52647b]">{items.length} published {items.length === 1 ? singular : `${singular}s`}</p>
          </div>
        </div>
        <button type="button" className={primaryButton} onClick={() => open('add')}><Plus aria-hidden="true" className="size-4" /> Add {singular}</button>
      </header>
      {items.length ? (
        <ul className="divide-y divide-[#e5edf9]">
          {items.map((item) => {
            const mediaUrl = isPost ? item.mediaUrl : item.videoUrl;
            const isVideo = item.mediaType === 'video' || /\.(mp4|webm|mov|m4v)(?:[?#]|$)/i.test(mediaUrl || '');
            const description = isPost ? item.description : item.caption;
            return (
              <li key={item.id} className="grid min-w-0 grid-cols-[88px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 p-4 sm:grid-cols-[132px_minmax(0,1fr)_auto] sm:gap-4 sm:px-6">
                <div className="relative aspect-video overflow-hidden rounded-lg border border-[#dce7f6] bg-[#142a49]">
                  {isVideo ? (
                    <video src={mediaUrl} controls playsInline preload="none" aria-label={item.title} className="size-full object-cover" />
                  ) : (
                    <img src={mediaUrl || '/images/visa-consult.jpg'} alt="" loading="lazy" className="size-full object-cover" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="break-words text-sm font-semibold text-[#142a49] sm:text-base">{item.title}</h3>
                  {description && <p className="mt-1 line-clamp-2 break-words text-sm text-[#52647b]">{description}</p>}
                  <p className="mt-1.5 text-xs text-[#52647b]">{isPost ? [item.category, item.publishedAt].filter(Boolean).join(' / ') : isVideo && item.duration ? `Video / ${item.duration}` : isVideo ? 'Video' : 'Cover image'}</p>
                </div>
                <div className="col-start-2 flex flex-wrap gap-2 sm:col-auto sm:justify-end">
                  <button type="button" aria-label={`Edit ${item.title}`} className={actionButton} onClick={() => open('edit', item)}><Pencil aria-hidden="true" className="size-4" /> Edit</button>
                  <button type="button" aria-label={`Delete ${item.title}`} className={`${actionButton} text-rose-700 hover:bg-rose-50`} onClick={() => open('delete', item)}><Trash2 aria-hidden="true" className="size-4" /> Delete</button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : <p className="p-6 text-sm text-[#52647b]">Your published {singular}s will appear here.</p>}

      <dialog ref={dialog} aria-labelledby="showcase-dialog-title"
        onClose={() => setAction(null)}
        onCancel={(event) => { if (busy) event.preventDefault(); }}
        className="fixed inset-0 m-auto max-h-[calc(100dvh-1.5rem)] w-[calc(100%-1.5rem)] max-w-lg overflow-auto rounded-2xl border border-[#dce7f6] bg-white p-0 shadow-2xl backdrop:bg-[#102647]/55">
        {action && (
          <form onSubmit={submit}>
            <header className="flex items-center justify-between gap-3 border-b border-[#e0e9f7] p-4 sm:px-5">
              <h2 id="showcase-dialog-title" className="text-lg font-semibold text-[#142a49]">{deleting ? `Delete ${singular}` : editing ? `Edit ${singular}` : `Add ${singular}`}</h2>
              <button type="button" aria-label={`Close ${singular} popup`} disabled={busy} onClick={() => dialog.current.close()} className={actionButton}><X aria-hidden="true" className="size-4" /></button>
            </header>
            <div className="space-y-4 p-4 text-sm text-[#344e70] sm:px-5">
              {deleting ? (
                <p>Remove <strong>{action.item.title}</strong> from your public {isPost ? 'posts' : 'work showcase'}?</p>
              ) : (
                <fieldset disabled={busy} className="space-y-4">
                  <label className="block font-semibold">Title
                    <input name="title" autoFocus required maxLength={120} defaultValue={action.item?.title || ''} className={field} />
                  </label>
                  {isPost && <label className="block font-semibold">Category
                    <select name="category" defaultValue={action.item?.category || 'Case Story'} className={field}>
                      {[...new Set([...(action.item?.category ? [action.item.category] : []), ...postCategories])].map((category) => <option key={category}>{category}</option>)}
                    </select>
                  </label>}
                  <label className="block font-semibold">{isPost ? 'Description' : 'Description (optional)'}
                    <textarea name={isPost ? 'description' : 'caption'} required={isPost} rows={3} maxLength={isPost ? 4000 : 1000}
                      defaultValue={isPost ? action.item?.description || '' : action.item?.caption || ''} className={`${field} resize-y`} />
                  </label>
                  {isPost && <label className="block font-semibold">Highlights (optional)
                    <input name="highlights" maxLength={1000} defaultValue={Array.isArray(action.item?.highlights) ? action.item.highlights.join(', ') : action.item?.highlights || ''} className={field} placeholder="Separate highlights with commas" />
                  </label>}
                  <label className="block rounded-xl border border-dashed border-[#b6cef1] bg-[#f7faff] p-3 font-semibold">
                    <span className="flex items-center gap-2"><UploadCloud aria-hidden="true" className="size-4 text-[#0847BA]" /> {editing ? 'Replace media (optional)' : isPost ? 'Image or video (optional)' : 'Video or cover image'}</span>
                    <span className="mt-1 block text-xs font-normal text-[#52647b]">{editing ? 'Leave blank to keep the current media. ' : ''}MP4, WebM, MOV, JPG, PNG or WebP up to 30 MB.</span>
                    <input type="file" accept=".mp4,.webm,.mov,.jpg,.jpeg,.png,.webp" onChange={chooseFile} className="mt-3 block w-full min-w-0 text-xs file:mr-2 file:cursor-pointer file:rounded-lg file:border-0 file:bg-[#e7f1ff] file:px-3 file:py-2 file:font-semibold file:text-[#0847BA]" />
                  </label>
                </fieldset>
              )}
              {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-rose-800">{error}</p>}
            </div>
            <footer className="flex flex-wrap justify-end gap-2 border-t border-[#e0e9f7] p-4 sm:px-5">
              <button type="button" disabled={busy} onClick={() => dialog.current.close()} className={actionButton}>Cancel</button>
              <button type="submit" disabled={busy} className={deleting ? 'min-h-11 rounded-xl bg-rose-700 px-4 text-sm font-semibold text-white enabled:cursor-pointer disabled:opacity-50' : primaryButton}>
                {busy ? 'Working…' : deleting ? `Delete ${singular}` : editing ? 'Save changes' : `Publish ${singular}`}
              </button>
            </footer>
          </form>
        )}
      </dialog>
    </section>
  );
}
