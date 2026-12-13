import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, List, Loader2, Minus, Plus, RotateCcw, Search, X, Moon, Palette, Sun } from 'lucide-react';
import { quranMetadata } from '../data/quran_metadata';
import { fullOfflineSurahs } from '../data/quran_text_full';
import { cacheRemoteAsset, fetchJsonWithOfflineCache, getCachedAsset } from '../utils/offlineCache';
import { safeStorage } from '../utils/safeStorage';

type MushafMetadata = { juz_number?: number; hizb_number?: number; chapter_id?: number };
interface MushafPageReaderProps { isEn?: boolean; onClose: () => void; }

const PAGE_COUNT = 604;
const IMAGE_BASE = 'https://cdn.jsdelivr.net/gh/GovarJabbar/Quran-PNG@master';
const METADATA_BASE = 'https://api.quran.com/api/v4/verses/by_page';
const CHAPTER_BASE = 'https://api.quran.com/api/v4/verses/by_chapter';

export default function MushafPageReader({ isEn = false, onClose }: MushafPageReaderProps) {
  const [page, setPage] = useState(() => {
    const saved = Number.parseInt(safeStorage.getItem('noor_mushaf_last_page') || '1', 10);
    return Number.isFinite(saved) ? Math.max(1, Math.min(PAGE_COUNT, saved)) : 1;
  });
  const [metadata, setMetadata] = useState<MushafMetadata | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [retry, setRetry] = useState(0);
  const [showPicker, setShowPicker] = useState(false);
  const [showDirectory, setShowDirectory] = useState(false);
  const [selectedSurah, setSelectedSurah] = useState(1);
  const [ayah, setAyah] = useState('1');
  const [pageInput, setPageInput] = useState('1');
  const [transitionDirection, setTransitionDirection] = useState<'next' | 'previous'>('next');
  const [jumping, setJumping] = useState(false);
  const [showOfflineText, setShowOfflineText] = useState(false);
  const [readerTheme, setReaderTheme] = useState<'paper' | 'night'>('paper');
  const [autoFlip, setAutoFlip] = useState(false);
  const [showReaderSettings, setShowReaderSettings] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const pinchStartDistance = useRef<number | null>(null);
  const pinchStartZoom = useRef(1);
  const zoomRef = useRef(1);
  const pendingZoomRef = useRef(1);
  const zoomFrameRef = useRef<number | null>(null);
  const imageUrl = `${IMAGE_BASE}/${String(page).padStart(3, '0')}.png`;
  const [resolvedImageUrl, setResolvedImageUrl] = useState(imageUrl);

  const setZoomSmoothly = (value: number) => {
    const nextZoom = Math.max(1, Math.min(3, value));
    zoomRef.current = nextZoom;
    pendingZoomRef.current = nextZoom;
    if (zoomFrameRef.current !== null) return;
    zoomFrameRef.current = requestAnimationFrame(() => {
      setZoom(pendingZoomRef.current);
      zoomFrameRef.current = null;
    });
  };

  useEffect(() => () => {
    if (zoomFrameRef.current !== null) cancelAnimationFrame(zoomFrameRef.current);
  }, []);

  useEffect(() => {
    safeStorage.setItem('noor_mushaf_last_page', String(page));
  }, [page]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setImageError(false);
    setShowOfflineText(false);
    setResolvedImageUrl(imageUrl);
    void fetchJsonWithOfflineCache<{ verses?: MushafMetadata[] }>(
      `${METADATA_BASE}/${page}?language=ar&words=false&fields=text_uthmani`,
      `mushaf-metadata-${page}`,
    ).then(({ data }) => { if (!cancelled) setMetadata(data.verses?.[0] || null); })
      .catch(() => { if (!cancelled) setMetadata(null); });
    void getCachedAsset(imageUrl).then((cachedUrl) => {
      if (!cancelled && cachedUrl !== imageUrl) setResolvedImageUrl(cachedUrl);
    }).catch(() => undefined);
    void cacheRemoteAsset(imageUrl).then((cachedUrl) => {
      if (!cancelled) setResolvedImageUrl(cachedUrl);
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, [page, imageUrl]);

  // Preload adjacent pages so the iPhone-like swipe does not wait on the network.
  useEffect(() => {
    [page - 1, page + 1].filter((value) => value >= 1 && value <= PAGE_COUNT).forEach((value) => {
      const image = new Image();
      image.src = `${IMAGE_BASE}/${String(value).padStart(3, '0')}.png`;
    });
  }, [page]);

  const go = (nextPage: number) => {
    const safePage = Math.max(1, Math.min(PAGE_COUNT, Math.round(nextPage)));
    if (safePage === page) { setRetry((value) => value + 1); return; }
    setTransitionDirection(safePage > page ? 'next' : 'previous');
    setPage(safePage);
    setPageInput(String(safePage));
    setZoomSmoothly(1);
  };

  const goToPage = () => {
    const requested = Number.parseInt(pageInput, 10);
    if (Number.isFinite(requested)) go(requested);
  };

  useEffect(() => {
    if (!autoFlip) return;
    const timer = window.setInterval(() => {
      setPage((current) => current >= PAGE_COUNT ? 1 : current + 1);
      setZoomSmoothly(1);
    }, 12000);
    return () => window.clearInterval(timer);
  }, [autoFlip]);

  const jumpToAyah = async () => {
    const verse = Math.max(1, Number.parseInt(ayah, 10) || 1);
    setJumping(true);
    try {
      const response = await fetch(`${CHAPTER_BASE}/${selectedSurah}?language=ar&per_page=300&fields=text_uthmani`);
      if (!response.ok) throw new Error('verse lookup failed');
      const data = await response.json() as { verses?: Array<{ verse_number?: number; page_number?: number }> };
      const target = data.verses?.find((item) => item.verse_number === verse);
      if (target?.page_number) { go(target.page_number); setShowPicker(false); }
    } catch (_) {
      // Keep the reader usable if verse metadata is offline.
    } finally { setJumping(false); }
  };

  const distance = (a: React.Touch, b: React.Touch) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  const surah = metadata?.chapter_id ? quranMetadata.find((item) => item.number === metadata.chapter_id) : null;

  return (
    <section className={`fixed inset-0 z-[1200] flex flex-col ${readerTheme === 'paper' ? 'bg-[#e8d8b5] text-[#3b2418]' : 'bg-[#0b0b0b] text-white'}`} dir="rtl"
      onTouchStart={(event) => {
        if (event.touches.length === 2) { pinchStartDistance.current = distance(event.touches[0], event.touches[1]); pinchStartZoom.current = zoomRef.current; touchStartX.current = null; }
        else touchStartX.current = event.changedTouches[0]?.clientX ?? null;
      }}
      onTouchMove={(event) => {
        if (event.touches.length === 2 && pinchStartDistance.current) {
          const next = pinchStartZoom.current * (distance(event.touches[0], event.touches[1]) / pinchStartDistance.current);
          setZoomSmoothly(next);
        }
      }}
      onTouchEnd={(event) => {
        if (pinchStartDistance.current) { pinchStartDistance.current = null; return; }
        if (zoomRef.current !== 1 || touchStartX.current == null) return;
        const delta = (event.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
        if (Math.abs(delta) > 55) go(page + (delta < 0 ? 1 : -1));
        touchStartX.current = null;
      }}>
      <header className={`shrink-0 flex items-center justify-between gap-2 px-3 pt-[max(10px,env(safe-area-inset-top))] pb-2 shadow-lg ${readerTheme === 'paper' ? 'bg-[#6f4325] text-[#fff7df]' : 'bg-[#171717] text-white'}`}>
        <button type="button" onClick={onClose} className="p-2 rounded-xl bg-white/10" aria-label="إغلاق المصحف"><X className="w-5 h-5" /></button>
        <div className="text-center min-w-0"><p className="text-[10px] text-emerald-200 truncate">الجزء {metadata?.juz_number ?? '—'}</p><h2 className="font-black text-amber-300 text-sm sm:text-base truncate">{surah ? `سورة ${surah.name}` : 'المصحف الشريف'}</h2><p className="text-[10px] text-emerald-200 truncate">صفحة <bdi dir="ltr">{page} من {PAGE_COUNT}</bdi></p></div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setShowReaderSettings((value) => !value)} className="p-2 rounded-lg bg-white/10" aria-label="إعدادات المصحف"><Palette className="w-4 h-4" /></button>
          <button type="button" onClick={() => setZoomSmoothly(zoomRef.current + .25)} className="p-2 rounded-lg bg-white/10" aria-label="تكبير الصفحة"><Plus className="w-4 h-4" /></button>
          <button type="button" onClick={() => setZoomSmoothly(zoomRef.current - .25)} className="p-2 rounded-lg bg-white/10" aria-label="تصغير الصفحة"><Minus className="w-4 h-4" /></button>
          <button type="button" onClick={() => setZoomSmoothly(1)} className="p-2 rounded-lg bg-white/10" aria-label="إعادة حجم الصفحة"><RotateCcw className="w-4 h-4" /></button>
        </div>
      </header>

      <div className={`shrink-0 flex flex-wrap justify-center gap-2 px-3 py-2 border-t border-white/10 ${readerTheme === 'paper' ? 'bg-[#80512e]' : 'bg-[#171717]'}`}>
        <button type="button" onClick={() => setShowPicker((value) => !value)} className="px-3 py-2 rounded-xl bg-amber-300 text-emerald-950 font-bold text-xs flex items-center gap-1"><BookOpen className="w-4 h-4" />اختيار السورة والآية</button>
        <button type="button" onClick={() => setShowDirectory((value) => !value)} className="px-3 py-2 rounded-xl bg-white/10 text-emerald-100 font-bold text-xs flex items-center gap-1"><List className="w-4 h-4" />الفهرس</button>
        <button type="button" onClick={() => go(page - 1)} disabled={page === 1} className="p-2 rounded-xl bg-white/10 disabled:opacity-30" aria-label="السابق"><ArrowRight className="w-5 h-5" /></button>
        <button type="button" onClick={() => go(page + 1)} disabled={page === PAGE_COUNT} className="p-2 rounded-xl bg-white/10 disabled:opacity-30" aria-label="التالي"><ArrowLeft className="w-5 h-5" /></button>
      </div>

      {showReaderSettings && <div className={`shrink-0 flex flex-wrap items-center justify-center gap-2 border-b px-3 py-2 text-xs font-bold ${readerTheme === 'paper' ? 'border-[#b78b55] bg-[#f5e8c7]' : 'border-white/10 bg-[#222]'}`}>
        <span className="flex items-center gap-1"><Palette className="h-4 w-4" /> مظهر المصحف:</span>
        <button type="button" onClick={() => setReaderTheme('paper')} className={`rounded-xl px-3 py-2 ${readerTheme === 'paper' ? 'bg-[#6f4325] text-white' : 'bg-black/10'}`}><Sun className="mr-1 inline h-4 w-4" />ورقي</button>
        <button type="button" onClick={() => setReaderTheme('night')} className={`rounded-xl px-3 py-2 ${readerTheme === 'night' ? 'bg-white text-black' : 'bg-black/10'}`}><Moon className="mr-1 inline h-4 w-4" />ليلي</button>
        <button type="button" onClick={() => setAutoFlip((value) => !value)} className={`rounded-xl px-3 py-2 ${autoFlip ? 'bg-amber-500 text-slate-950' : 'bg-black/10'}`}>{autoFlip ? 'إيقاف التصفح التلقائي' : 'تشغيل التصفح التلقائي'}</button>
      </div>}

      {showPicker && <div className="shrink-0 p-3 bg-[#102421] border-b border-amber-300/20 flex flex-wrap gap-2 items-center">
        <select value={selectedSurah} onChange={(event) => setSelectedSurah(Number(event.target.value))} className="flex-1 min-w-[170px] rounded-xl bg-white text-slate-900 p-2 text-sm" aria-label="اختيار السورة">
          {quranMetadata.map((item) => <option key={item.number} value={item.number}>{item.number}. {item.name}</option>)}
        </select>
        <input value={ayah} onChange={(event) => setAyah(event.target.value.replace(/\D/g, ''))} inputMode="numeric" min="1" className="w-20 rounded-xl bg-white text-slate-900 p-2 text-sm" placeholder="الآية" aria-label="رقم الآية" />
        <button type="button" onClick={jumpToAyah} disabled={jumping} className="rounded-xl bg-emerald-500 px-3 py-2 font-bold text-sm">{jumping ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4 inline" />} انتقال</button>
      </div>}

      {showDirectory && <div className="shrink-0 p-3 bg-[#102421] border-b border-amber-300/20 space-y-2">
        <div className="flex gap-2 items-center">
          <label htmlFor="mushaf-page-input" className="text-xs text-emerald-100 font-bold">انتقال إلى صفحة</label>
          <input id="mushaf-page-input" value={pageInput} onChange={(event) => setPageInput(event.target.value.replace(/\D/g, ''))} onKeyDown={(event) => { if (event.key === 'Enter') goToPage(); }} inputMode="numeric" min="1" max={PAGE_COUNT} className="w-20 rounded-xl bg-white text-slate-900 p-2 text-sm text-center" />
          <button type="button" onClick={goToPage} className="rounded-xl bg-emerald-500 px-3 py-2 font-bold text-sm">انتقال</button>
          <span className="text-[11px] text-emerald-200">604 صفحة · 30 جزءاً</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {quranMetadata.slice(0, 12).map((item) => <button key={item.number} type="button" onClick={() => { setSelectedSurah(item.number); setShowDirectory(false); setShowPicker(true); }} className="shrink-0 rounded-xl bg-white/10 px-3 py-2 text-xs text-emerald-100">{item.number}. {item.name}</button>)}
        </div>
      </div>}

      <main className={`flex-1 min-h-0 overflow-auto p-2 sm:p-4 flex items-start justify-center overscroll-contain ${readerTheme === 'paper' ? 'bg-[#d6bd91]' : 'bg-[#080808]'}`} style={{ touchAction: 'pan-y' }}>
        <div key={`${page}-${transitionDirection}`} className={`relative shrink-0 flex justify-center mushaf-page-enter ${transitionDirection === 'previous' ? 'mushaf-page-previous' : ''}`} style={{ width: `${zoom * 100}%`, minWidth: zoom > 1 ? `${zoom * 100}%` : undefined, willChange: 'transform, opacity' }}>
          {loading && <div className="absolute z-10 top-4 left-1/2 -translate-x-1/2 rounded-full bg-emerald-950/90 text-white px-3 py-2"><Loader2 className="w-5 h-5 animate-spin" /></div>}
          {imageError ? <div className="w-full min-h-[78vh] rounded-lg bg-[#fffdf7] text-slate-900 text-center p-5 shadow-2xl">
            {!showOfflineText ? <div className="flex min-h-[68vh] flex-col items-center justify-center gap-3">
              <BookOpen className="h-10 w-10 text-emerald-800" />
              <p className="font-bold">تعذر تحميل صورة الصفحة من المصدر الخارجي.</p>
              <p className="max-w-md text-sm leading-7 text-slate-600">يمكنك القراءة الآن من النص القرآني المحلي المحفوظ داخل التطبيق، أو إعادة المحاولة عند توفر الإنترنت.</p>
              <div className="flex flex-wrap justify-center gap-2">
                <button type="button" onClick={() => setShowOfflineText(true)} className="rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white">فتح النص المحلي</button>
                <button type="button" onClick={() => { setImageError(false); setLoading(true); setRetry((value) => value + 1); }} className="rounded-xl border border-emerald-800 px-4 py-2 font-bold text-emerald-900">إعادة المحاولة</button>
              </div>
            </div> : <div className="mx-auto max-w-3xl text-right" dir="rtl">
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-emerald-900/15 pb-3"><div><p className="text-xs text-emerald-800">عرض نصي محلي دون اتصال</p><h3 className="text-xl font-black text-emerald-950">سورة {fullOfflineSurahs[selectedSurah]?.name || quranMetadata.find((item) => item.number === selectedSurah)?.name}</h3></div><button type="button" onClick={() => setShowOfflineText(false)} className="rounded-xl bg-emerald-900 px-3 py-2 text-sm font-bold text-white">صورة الصفحة</button></div>
              <div className="space-y-4 text-center text-xl leading-[2.2]" style={{ fontFamily: 'serif' }}>{fullOfflineSurahs[selectedSurah]?.ayahs.map((item) => <p key={item.number}><span className="ml-2 inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-emerald-900/10 px-1 text-xs text-emerald-900">{item.number}</span>{item.text}</p>) || <p className="text-base text-slate-600">النص المحلي لهذه السورة غير متاح في النسخة الحالية.</p>}</div>
            </div>}
          </div> : <img key={`${resolvedImageUrl}-${retry}`} src={resolvedImageUrl} alt={`صفحة المصحف رقم ${page}`} loading="eager" fetchPriority="high" decoding="async" className="block w-full h-auto object-contain rounded-sm shadow-2xl bg-white select-none" draggable={false} onLoad={() => setLoading(false)} onError={() => { setLoading(false); setImageError(true); }} />}
        </div>
      </main>

      <style>{`@keyframes mushaf-page-next { from { opacity: .55; transform: translateX(-18px); } to { opacity: 1; transform: translateX(0); } } @keyframes mushaf-page-previous { from { opacity: .55; transform: translateX(18px); } to { opacity: 1; transform: translateX(0); } } .mushaf-page-enter { animation: mushaf-page-next 180ms ease-out; } .mushaf-page-enter.mushaf-page-previous { animation-name: mushaf-page-previous; }`}</style>

      <footer className={`shrink-0 flex items-center justify-center gap-4 px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-2 ${readerTheme === 'paper' ? 'bg-[#6f4325] text-[#fff7df]' : 'bg-[#171717]'}`}><button type="button" disabled={page === 1} onClick={() => go(page - 1)} className="p-3 rounded-2xl bg-white/10 disabled:opacity-30" aria-label="الصفحة السابقة"><ArrowRight className="w-5 h-5" /></button><div className="text-center"><span className="font-bold text-[#f7d98b] text-lg">الصفحة <bdi dir="ltr">{page} من {PAGE_COUNT}</bdi></span><p className="text-[10px] opacity-80">{metadata ? `الجزء ${metadata.juz_number ?? '—'} · الحزب ${metadata.hizb_number ?? '—'}` : ''} · {Math.round(zoom * 100)}%</p></div><button type="button" disabled={page === PAGE_COUNT} onClick={() => go(page + 1)} className="p-3 rounded-2xl bg-white/10 disabled:opacity-30" aria-label="الصفحة التالية"><ArrowLeft className="w-5 h-5" /></button></footer>
    </section>
  );
}
