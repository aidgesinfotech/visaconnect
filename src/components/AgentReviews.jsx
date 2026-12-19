import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BadgeCheck, LogIn, MessageSquareQuote, Send, Star, UserRound } from 'lucide-react';
import { useDemo } from '../context/DemoContext';

const TOKEN_KEY = 'visaigo_customer_token';

function Stars({ value = 0, size = 'md', onSelect, interactive = false }) {
  const px = size === 'lg' ? 'size-6' : size === 'sm' ? 'size-3.5' : 'size-4';
  return (
    <div className={`inline-flex items-center gap-0.5 ${interactive ? 'gap-1' : ''}`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= Math.round(value);
        const common = `${px} ${filled ? 'fill-[#FE9203] text-[#FE9203]' : 'text-[#d5deea]'}`;
        if (!interactive) return <Star key={n} className={common} />;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onSelect?.(n)}
            className="cursor-pointer rounded-md p-0.5 transition hover:scale-110"
            aria-label={`${n} star${n === 1 ? '' : 's'}`}
          >
            <Star className={common} />
          </button>
        );
      })}
    </div>
  );
}

function formatDate(value) {
  if (!value) return '';
  try {
    return new Date(value).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'ST';
}

export default function AgentReviews({ agent }) {
  const { activeCustomer, showToast } = useDemo();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ count: 0, avgRating: 0, breakdown: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 } });
  const [myReview, setMyReview] = useState(null);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const loginHref = `/customer?next=${encodeURIComponent(location.pathname + '#reviews')}`;

  const load = useCallback(async () => {
    if (!agent?.id) return;
    setLoading(true);
    try {
      const headers = {};
      const token = localStorage.getItem(TOKEN_KEY);
      if (token) headers.Authorization = `Bearer ${token}`;
      const res = await fetch(`/api/agents/${encodeURIComponent(agent.id)}/reviews`, {
        headers,
        credentials: 'include',
        cache: 'no-store',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to load reviews');
      setReviews(data.reviews || []);
      setSummary(data.summary || { count: 0, avgRating: 0, breakdown: {} });
      setMyReview(data.myReview || null);
      if (data.myReview) {
        setRating(data.myReview.rating);
        setTitle(data.myReview.title || '');
        setBody(data.myReview.body || '');
      }
    } catch (error) {
      showToast?.(error.message || 'Could not load reviews', 'error');
    } finally {
      setLoading(false);
    }
  }, [agent?.id, showToast]);

  useEffect(() => {
    load();
  }, [load]);

  const maxBar = useMemo(() => {
    const values = Object.values(summary.breakdown || {});
    return Math.max(1, ...values.map(Number));
  }, [summary]);

  async function submitReview(event) {
    event.preventDefault();
    if (!activeCustomer) {
      showToast('Sign in to leave a review.', 'info');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/customer/agents/${encodeURIComponent(agent.id)}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem(TOKEN_KEY) || ''}`,
        },
        credentials: 'include',
        body: JSON.stringify({ rating, title, body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not save review');
      showToast(myReview ? 'Review updated.' : 'Thanks — your review is live.', 'success');
      await load();
    } catch (error) {
      showToast(error.message || 'Could not save review', 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section id="reviews" className="scroll-mt-28 rounded-2xl border border-[#e3ebf7] bg-white p-5 shadow-[0_12px_32px_-24px_rgba(16,45,88,.35)] sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[#FE9203] uppercase">Student reviews</p>
          <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-[#142a49] sm:text-2xl">
            Reviews for {agent.agency || agent.name}
          </h2>
          <p className="mt-1 text-sm text-[#52647b]">
            Honest feedback from travelers who connected on VISAIGO.
          </p>
        </div>
        <div className="rounded-2xl border border-[#eaf0f8] bg-[#f7faff] px-4 py-3 text-center">
          <p className="text-2xl font-semibold tabular-nums text-[#142a49]">
            {(summary.avgRating || agent.rating || 0).toFixed?.(2) ?? summary.avgRating}
          </p>
          <Stars value={summary.avgRating || agent.rating || 0} size="sm" />
          <p className="mt-1 text-[11px] font-medium text-[#7a8ba3]">
            {summary.count} review{summary.count === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      {summary.count > 0 && (
        <div className="mt-5 grid gap-1.5 sm:max-w-sm">
          {[5, 4, 3, 2, 1].map((n) => {
            const count = Number(summary.breakdown?.[n] || 0);
            const pct = Math.round((count / maxBar) * 100);
            return (
              <div key={n} className="flex items-center gap-2 text-[11px]">
                <span className="w-8 font-semibold text-[#52647b]">{n}★</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#eef2f8]">
                  <div className="h-full rounded-full bg-[#FE9203]" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-6 text-right tabular-nums text-[#8a97ab]">{count}</span>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-[#e8eef8] bg-[#fbfcfe] p-4 sm:p-5">
        {activeCustomer ? (
          <form onSubmit={submitReview} className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#142a49]">
                  {myReview ? 'Update your review' : 'Write a review'}
                </h3>
                <p className="text-xs text-[#64748b]">Signed in as {activeCustomer.name}</p>
              </div>
              <Stars value={rating} size="lg" interactive onSelect={setRating} />
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder="Title (optional)"
              className="w-full rounded-xl border border-[#e3ebf7] bg-white px-3.5 py-2.5 text-sm text-[#142a49] outline-none focus:border-[#0847BA]"
            />
            <textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={4}
              maxLength={1200}
              required
              placeholder="Share what went well — response speed, clarity, document help…"
              className="w-full resize-y rounded-xl border border-[#e3ebf7] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#142a49] outline-none focus:border-[#0847BA]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] text-[#8a97ab]">{body.trim().length}/1200 · min 20 characters</p>
              <button
                type="submit"
                disabled={saving}
                className="btn-brand-blue inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl px-4 text-xs font-semibold disabled:opacity-60"
              >
                <Send className="size-3.5" />
                {saving ? 'Saving…' : myReview ? 'Update review' : 'Post review'}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#edf4ff] text-[#0847BA]">
                <LogIn className="size-5" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#142a49]">Sign in to leave a review</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#52647b]">
                  Only registered students / customers can post reviews. Login or create an account to share your experience with {agent.agency || agent.name}.
                </p>
              </div>
            </div>
            <Link
              to={loginHref}
              className="btn-brand-blue inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-xs font-semibold"
            >
              <UserRound className="size-4" />
              Login / Register
            </Link>
          </div>
        )}
      </div>

      <div className="mt-6 space-y-3">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-24 animate-pulse rounded-2xl bg-[#eef2f8]" />
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#dce6f4] bg-[#f7faff] px-5 py-10 text-center">
            <MessageSquareQuote className="mx-auto size-8 text-[#0847BA]/45" />
            <h3 className="mt-3 text-sm font-semibold text-[#142a49]">No reviews yet</h3>
            <p className="mt-1 text-xs text-[#64748b]">Be the first student to share feedback for this specialist.</p>
          </div>
        ) : (
          reviews.map((review) => (
            <article
              key={review.id}
              className={`rounded-2xl border p-4 sm:p-5 ${
                review.isMine ? 'border-[#cfe0ff] bg-[#f5f9ff]' : 'border-[#e8eef8] bg-[#fafcff]'
              }`}
            >
              <div className="flex items-start gap-3">
                <div className="grid size-11 shrink-0 place-items-center rounded-full bg-[#0847BA] text-xs font-semibold text-white">
                  {initials(review.customerName)}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-[#142a49]">{review.customerName}</h3>
                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                      <BadgeCheck className="size-3" /> Verified customer
                    </span>
                    {review.isMine ? (
                      <span className="rounded-md bg-[#edf4ff] px-1.5 py-0.5 text-[10px] font-semibold text-[#0847BA]">Your review</span>
                    ) : null}
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2">
                    <Stars value={review.rating} size="sm" />
                    <span className="text-[11px] text-[#8a97ab]">{formatDate(review.createdAt)}</span>
                  </div>
                  {review.title ? (
                    <p className="mt-2 text-sm font-semibold text-[#243955]">{review.title}</p>
                  ) : null}
                  <p className="mt-1.5 text-sm leading-relaxed text-[#3d4d63]">{review.body}</p>
                </div>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
