/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  BookOpen, 
  Search, 
  Sparkles, 
  AlertCircle, 
  ArrowRight, 
  Minus, 
  Plus, 
  BookOpenCheck, 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Loader2, 
  Headphones,
  Award,
  Target,
  Calendar,
  CheckCircle,
  TrendingUp,
  Clock,
  Bookmark,
  Star,
  Copy,
  Share2,
  Check,
  CheckCheck,
  SkipBack,
  SkipForward,
  RotateCcw,
  RotateCw,
  Repeat,
  ShieldCheck
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { quranMetadata } from '../data/quran_metadata';
import { offlineSurahs } from '../data/quran_text';
import { QURAN_RECITERS, QuranReciter } from '../data/quran_reciters';
import { SurahMetadata, SurahDetail, Ayah } from '../types';
import { safeStorage } from '../utils/safeStorage';
import { fetchJsonWithOfflineCache } from '../utils/offlineCache';
import { loadTafsirSurah, TAFSIR_SOURCES } from '../services/tafsirOfflineManager';
import { normalizeArabicSearch } from '../utils/quranSearch';
import MushafPageReader from './MushafPageReader';
import QuranSciencesHub from './QuranSciencesHub';

const FONT_FAMILIES = [
  { id: 'amiri', name: 'خط حفص / عثماني (الأميري)', class: 'font-amiri' },
  { id: 'scheherazade', name: 'خط النسخ (شهرزاد)', class: 'font-scheherazade' },
  { id: 'kufi', name: 'خط كوفي (ريم كوفي)', class: 'font-kufi' },
  { id: 'cairo', name: 'خط حديث (كايرو)', class: 'font-cairo' },
  { id: 'sans', name: 'خط النظام الافتراضي', class: 'font-sans' }
];

// Some offline/API payloads include the basmala in the first ayah while the
// reader also renders it separately. Strip only that duplicated prefix for
// surahs other than Al-Fatihah and At-Tawbah. The Quran data may use alif
// wasla (ٱ) or ordinary alif (ا), so both verified forms are accepted here.
const normaliseSurahBasmala = (surah: SurahDetail): SurahDetail => {
  if (surah.number === 1 || surah.number === 9 || !surah.ayahs?.length) return surah;
  const basmala = /^بِسْمِ\s+[ٱا]للَّهِ\s+[ٱا]لرَّحْمَٰنِ\s+[ٱا]لرَّحِيمِ(?:\s+|$)/u;
  const first = surah.ayahs[0];
  if (!basmala.test(first.text)) return surah;
  return {
    ...surah,
    ayahs: surah.ayahs.map((ayah, index) =>
      index === 0 ? { ...ayah, text: ayah.text.replace(basmala, '').trim() } : ayah,
    ),
  };
};

interface QuranSectionProps {
  isEn?: boolean;
}

export default function QuranSection({ isEn = false }: QuranSectionProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSurah, setSelectedSurah] = useState<SurahDetail | null>(null);
  const [pendingAyah, setPendingAyah] = useState<number | null>(null);
  const [isMushafOpen, setIsMushafOpen] = useState(false);
  const [activeQuranPanel, setActiveQuranPanel] = useState<'home' | 'mushaf' | 'ayahs' | 'tafsir' | 'audio' | 'tools'>('home');
  const [fontSize, setFontSize] = useState<number>(24);
  const [activeFontFamily, setActiveFontFamily] = useState<string>('amiri');
  const [isLoadingSurahText, setIsLoadingSurahText] = useState<boolean>(false);
  
  // Bookmarks & Favorites
  const [savedBookmark, setSavedBookmark] = useState<{ surahNumber: number; ayahNumber: number; surahName: string } | null>(() => {
    const saved = safeStorage.getItem('noor_quran_bookmark');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return null;
  });

  const [favoriteAyahs, setFavoriteAyahs] = useState<string[]>(() => {
    const saved = safeStorage.getItem('noor_quran_fav_ayahs');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return [];
  });

  const [copiedAyahKey, setCopiedAyahKey] = useState<string | null>(null);
  const [contextAyah, setContextAyah] = useState<{ number: number; text: string } | null>(null);
  const ayahPressTimer = useRef<number | null>(null);

  // Audio Player states
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [activeReciterId, setActiveReciterId] = useState<string>('alafasy');
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [isAudioLoading, setIsAudioLoading] = useState<boolean>(false);
  const [volume, setVolume] = useState<number>(0.8);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<boolean>(false);
  const [usingFallback, setUsingFallback] = useState<boolean>(false);

  // Tafsir request state
  const [isLoadingTafsir, setIsLoadingTafsir] = useState<boolean>(false);
  const [tafsirResult, setTafsirResult] = useState<string | null>(null);
  const [activeTafsirAyah, setActiveTafsirAyah] = useState<number | null>(null);
  const [activeTafsirSource, setActiveTafsirSource] = useState<'saadi' | 'ibn-kathir'>('saadi');

  // Manual specific ayah lookup state
  const [lookupSurah, setLookupSurah] = useState<number>(18);
  const [lookupAyah, setLookupAyah] = useState<number>(1);
  const [lookupResult, setLookupResult] = useState<string | null>(null);
  const [isLookingUp, setIsLookingUp] = useState<boolean>(false);

  // Quick Directory Audio Play state
  const [directPlaySurahNum, setDirectPlaySurahNum] = useState<number>(1);
  const [directAudioPlaying, setDirectAudioPlaying] = useState<boolean>(false);
  const [directAudioLoading, setDirectAudioLoading] = useState<boolean>(false);

  const filteredSurahs = quranMetadata.filter((surah) => {
    const normalizedQuery = normalizeArabicSearch(searchQuery);
    return (
      normalizeArabicSearch(surah.name).includes(normalizedQuery) ||
      surah.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      surah.number.toString() === searchQuery
    );
  });

  // Handle Surah selection with offline cache + online fallback
  const handleSelectSurah = async (surahMeta: SurahMetadata, targetAyah?: number) => {
    setTafsirResult(null);
    setActiveTafsirAyah(null);
    setPendingAyah(targetAyah ?? null);

    // 1. Load the complete verified Uthmani text as an offline code-split
    // chunk. The older records are merged last for their local summaries.
    const { fullOfflineSurahs } = await import('../data/quran_text_full');
    // The complete verified Uthmani dataset must win over the legacy five-surah
    // summaries; the latter may contain tafsir snippets but not full ayah text.
    const bundledOfflineSurahs = { ...offlineSurahs, ...fullOfflineSurahs };
    if (bundledOfflineSurahs[surahMeta.number]?.ayahs?.length > 0) {
      setSelectedSurah(normaliseSurahBasmala({ ...surahMeta, ...bundledOfflineSurahs[surahMeta.number] }));
      return;
    }

    // 2. Check local persistent storage cache
    const cacheKey = `noor_quran_surah_cached_${surahMeta.number}`;
    const cachedData = safeStorage.getItem(cacheKey);
    if (cachedData) {
      try {
        const parsed = JSON.parse(cachedData);
        setSelectedSurah(normaliseSurahBasmala(parsed));
        return;
      } catch (e) {}
    }

    // 3. Fallback to API and cache
    setIsLoadingSurahText(true);
    setSelectedSurah({
      ...surahMeta,
      ayahs: []
    });

    try {
      const { data } = await fetchJsonWithOfflineCache<any>(
        `https://api.alquran.cloud/v1/surah/${surahMeta.number}/quran-uthmani`,
        `quran-surah-${surahMeta.number}`,
      );
      if (data && data.code === 200 && data.data && data.data.ayahs) {
        const loadedAyahs: Ayah[] = data.data.ayahs.map((a: any) => ({
          number: a.numberInSurah,
          text: a.text
        }));

        const fullSurah: SurahDetail = {
          ...surahMeta,
          ayahs: loadedAyahs
        };

        safeStorage.setItem(cacheKey, JSON.stringify(fullSurah));
        setSelectedSurah(normaliseSurahBasmala(fullSurah));
      }
    } catch (err) {
      console.warn('Could not fetch online surah text:', err);
    } finally {
      setIsLoadingSurahText(false);
    }
  };

  useEffect(() => {
    if (!selectedSurah || pendingAyah === null) return;
    const timer = window.setTimeout(() => {
      document.getElementById(`ayah-${pendingAyah}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setPendingAyah(null);
    }, 80);
    return () => window.clearTimeout(timer);
  }, [selectedSurah, pendingAyah]);

  const handleToggleAyahFavorite = (surahNum: number, ayahNum: number, text: string) => {
    const key = `${surahNum}:${ayahNum}`;
    let updated: string[];
    if (favoriteAyahs.includes(key)) {
      updated = favoriteAyahs.filter(k => k !== key);
    } else {
      updated = [...favoriteAyahs, key];
    }
    setFavoriteAyahs(updated);
    safeStorage.setItem('noor_quran_fav_ayahs', JSON.stringify(updated));
  };

  const handleSaveBookmark = (surahNum: number, ayahNum: number, surahName: string) => {
    const bm = { surahNumber: surahNum, ayahNumber: ayahNum, surahName };
    setSavedBookmark(bm);
    safeStorage.setItem('noor_quran_bookmark', JSON.stringify(bm));
  };

  const handleCopyAyah = (surahName: string, ayahNum: number, text: string) => {
    const key = `${surahName}:${ayahNum}`;
    const fullText = `﴿ ${text} ﴾ [سورة ${surahName}: الآية ${ayahNum}] - من تطبيق نور الإسلام`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(fullText);
      setCopiedAyahKey(key);
      setTimeout(() => setCopiedAyahKey(null), 2000);
    }
  };

  const handleShareAyah = (surahName: string, ayahNum: number, text: string) => {
    const fullText = `﴿ ${text} ﴾\n[سورة ${surahName}: الآية ${ayahNum}]\nتطبيق نور الإسلام`;
    if (navigator.share) {
      navigator.share({
        title: `آية من سورة ${surahName}`,
        text: fullText
      }).catch(() => {});
    } else {
      handleCopyAyah(surahName, ayahNum, text);
    }
  };

  const startAyahPress = (ayah: Ayah) => {
    if (ayahPressTimer.current !== null) window.clearTimeout(ayahPressTimer.current);
    ayahPressTimer.current = window.setTimeout(() => setContextAyah({ number: ayah.number, text: ayah.text }), 550);
  };

  const cancelAyahPress = () => {
    if (ayahPressTimer.current !== null) window.clearTimeout(ayahPressTimer.current);
    ayahPressTimer.current = null;
  };

  const handleFetchSurahTafsir = async (surahNum: number, name: string) => {
    setIsLoadingTafsir(true);
    setTafsirResult(null);
    try {
      const source = TAFSIR_SOURCES[activeTafsirSource];
      const entries = await loadTafsirSurah(activeTafsirSource, surahNum) as any[];
      const text = entries
        .filter((entry: any) => entry?.text)
        .map((entry: any, index: number) => `### الآية ${entry.ayah || index + 1}\n\n${entry.text}`)
        .join('\n\n---\n\n');
      setTafsirResult(`**المصدر:** ${source.reference}\n\n${text || 'لا يتوفر نص التفسير لهذه السورة حاليًا.'}`);
    } catch (e) {
      setTafsirResult('⚠️ تعذر تحميل التفسير الموثق حاليًا. تحقق من اتصال الإنترنت ثم أعد المحاولة.');
    } finally {
      setIsLoadingTafsir(false);
    }
  };

  const handleFetchAyahTafsir = async (surahNum: number, surahName: string, ayahNum: number) => {
    setIsLoadingTafsir(true);
    setActiveTafsirAyah(ayahNum);
    setTafsirResult(null);
    try {
      const source = TAFSIR_SOURCES[activeTafsirSource];
      const entries = await loadTafsirSurah(activeTafsirSource, surahNum) as any[];
      const entry = entries.find((item) => Number(item?.ayah) === ayahNum);
      setTafsirResult(`**المصدر:** ${source.reference}\n\n${entry?.text || 'لا يتوفر نص التفسير لهذه الآية حاليًا.'}`);
    } catch (e) {
      setTafsirResult('⚠️ تعذر تحميل التفسير الموثق حاليًا.');
    } finally {
      setIsLoadingTafsir(false);
    }
  };

  const handleManualAyahLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLookingUp(true);
    setLookupResult(null);
    
    const surahMeta = quranMetadata.find(s => s.number === Number(lookupSurah));
    const sName = surahMeta ? surahMeta.name : `سورة رقم ${lookupSurah}`;

    try {
      const source = TAFSIR_SOURCES[activeTafsirSource];
      const entries = await loadTafsirSurah(activeTafsirSource, lookupSurah) as any[];
      const entry = entries.find((item) => Number(item?.ayah) === lookupAyah);
      setLookupResult(`**المصدر:** ${source.reference}\n\n${entry?.text || 'لا يتوفر نص التفسير لهذه الآية حاليًا.'}`);
    } catch (err) {
      setLookupResult('⚠️ عذراً، تعذر جلب التفسير لهذه الآية حالياً.');
    } finally {
      setIsLookingUp(false);
    }
  };

  const changeFontSize = (delta: number) => {
    setFontSize(prev => Math.min(Math.max(prev + delta, 16), 40));
  };

  // Audio player handlers & effects
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      setIsAudioLoading(false);
      setAudioError(false);
      setUsingFallback(false);
      
      if (selectedSurah) {
        const padded = String(selectedSurah.number).padStart(3, '0');
        const reciter = QURAN_RECITERS.find(r => r.id === activeReciterId) || QURAN_RECITERS[0];
        if (reciter) {
          audioRef.current.src = `${reciter.url}${padded}.mp3`;
          audioRef.current.load();
        }
      }
    }
  }, [selectedSurah]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.loop = isLooping;
    }
  }, [isLooping]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const handleReciterChange = (reciterId: string) => {
    setActiveReciterId(reciterId);
    setUsingFallback(false);
    setAudioError(false);
    if (!selectedSurah) return;

    const wasPlaying = isPlaying;
    setIsAudioLoading(true);

    const padded = String(selectedSurah.number).padStart(3, '0');
    const reciter = QURAN_RECITERS.find(r => r.id === reciterId) || QURAN_RECITERS[0];
    if (reciter && audioRef.current) {
      audioRef.current.src = `${reciter.url}${padded}.mp3`;
      audioRef.current.load();
      if (wasPlaying) {
        audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(err => {
          console.error("Audio play failed, trying fallback:", err);
          handleAudioError();
        });
      } else {
        setIsPlaying(false);
      }
    }
  };

  const handleAudioError = () => {
    if (!selectedSurah || !audioRef.current) return;
    const padded = String(selectedSurah.number).padStart(3, '0');
    const reciter = QURAN_RECITERS.find(r => r.id === activeReciterId) || QURAN_RECITERS[0];

    if (!usingFallback && reciter?.fallbackUrl) {
      // Auto-fallback to secondary high speed mirror
      setUsingFallback(true);
      setIsAudioLoading(true);
      audioRef.current.src = `${reciter.fallbackUrl}${padded}.mp3`;
      audioRef.current.load();
      audioRef.current.play().then(() => {
        setIsPlaying(true);
        setIsAudioLoading(false);
        setAudioError(false);
      }).catch(() => {
        setIsAudioLoading(false);
        setIsPlaying(false);
        setAudioError(true);
      });
    } else {
      setIsAudioLoading(false);
      setIsPlaying(false);
      setAudioError(true);
    }
  };

  const handlePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      setAudioError(false);
      setIsAudioLoading(true);
      audioRef.current.play().then(() => {
        setIsPlaying(true);
        setIsAudioLoading(false);
      }).catch(err => {
        console.error("Failed to play audio, trying fallback:", err);
        handleAudioError();
      });
    }
  };

  const skipTime = (delta: number) => {
    if (!audioRef.current) return;
    const newTime = Math.min(Math.max(audioRef.current.currentTime + delta, 0), duration || 1000);
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const cyclePlaybackRate = () => {
    const rates = [1.0, 1.25, 1.5, 0.75];
    const nextIdx = (rates.indexOf(playbackRate) + 1) % rates.length;
    setPlaybackRate(rates[nextIdx]);
  };

  const handleNextSurah = () => {
    if (!selectedSurah) return;
    const nextNum = selectedSurah.number === 114 ? 1 : selectedSurah.number + 1;
    const nextMeta = quranMetadata.find(s => s.number === nextNum);
    if (nextMeta) {
      handleSelectSurah(nextMeta);
    }
  };

  const handlePrevSurah = () => {
    if (!selectedSurah) return;
    const prevNum = selectedSurah.number === 1 ? 114 : selectedSurah.number - 1;
    const prevMeta = quranMetadata.find(s => s.number === prevNum);
    if (prevMeta) {
      handleSelectSurah(prevMeta);
    }
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    if (audioRef.current) {
      audioRef.current.volume = val;
      audioRef.current.muted = val === 0;
    }
  };

  const toggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    if (audioRef.current) {
      audioRef.current.muted = nextMute;
    }
  };

  const formatTime = (timeInSeconds: number) => {
    if (isNaN(timeInSeconds)) return '00:00';
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  };

  const activeFontClass = FONT_FAMILIES.find(f => f.id === activeFontFamily)?.class || 'font-amiri';

  if (isMushafOpen) {
    return <MushafPageReader isEn={isEn} onClose={() => setIsMushafOpen(false)} />;
  }

  return (
    <div className="w-full bg-[#061214] border border-emerald-500/20 rounded-3xl p-4 sm:p-6 space-y-6 text-right font-sans shadow-xl">
      <audio
        ref={audioRef}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) {
            setDuration(audioRef.current.duration);
            setIsAudioLoading(false);
            setAudioError(false);
          }
        }}
        onPlay={() => {
          setIsPlaying(true);
          setIsAudioLoading(false);
        }}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          if (!isLooping) {
            setIsPlaying(false);
            setCurrentTime(0);
          }
        }}
        onError={() => handleAudioError()}
        onWaiting={() => setIsAudioLoading(true)}
        onCanPlay={() => {
          setIsAudioLoading(false);
          setAudioError(false);
        }}
      />
      
      {/* 1. Main Quran Directory or Selected Surah */}
      {!selectedSurah ? (
        <div className="space-y-6">
          
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pb-3 border-b border-emerald-500/20">
            <div className="flex items-center gap-3">
              <span className="p-2.5 bg-gradient-to-tr from-emerald-600 to-teal-500 text-white rounded-2xl shadow-md">
                <BookOpen className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-lg sm:text-xl font-black text-white">المصحف الشريف وتفسير السور</h3>
                <p className="text-xs text-emerald-400 font-medium">
                  تصفح وقراءة سور القرآن الـ ١١٤ كاملة مع الاستماع والتفسير
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsMushafOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-black text-xs shadow-lg active:scale-95"
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>{isEn ? 'Open Mushaf' : 'فتح المصحف'}</span>
            </button>

          </div>

          {/* Quran hub navigation: each experience is a separate in-app section. */}
          <nav aria-label="أقسام القرآن الكريم" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {([
              ['home', 'الرئيسية', 'ملخص القرآن'],
              ['mushaf', 'المصحف الشريف', '604 صفحة'],
              ['ayahs', 'الآيات والسور', 'فهرس وبحث'],
              ['tafsir', 'التفسير', 'تفسير موثق'],
              ['audio', 'الصوتيات', 'التلاوات'],
              ['tools', 'أدوات القرآن', 'علوم وختمة'],
            ] as const).map(([panel, title, subtitle]) => (
              <button
                key={panel}
                type="button"
                onClick={() => {
                  setActiveQuranPanel(panel);
                  if (panel === 'mushaf') setIsMushafOpen(true);
                }}
                className={`rounded-2xl border p-3 text-right transition active:scale-[.98] ${activeQuranPanel === panel ? 'border-amber-300 bg-amber-300 text-slate-950 shadow-lg' : 'border-emerald-400/20 bg-[#0b2528] text-white hover:border-emerald-300/60'}`}
              >
                <span className="block text-xs font-black">{title}</span>
                <span className={`mt-1 block text-[10px] font-bold ${activeQuranPanel === panel ? 'text-slate-700' : 'text-slate-300'}`}>{subtitle}</span>
              </button>
            ))}
          </nav>

          {activeQuranPanel === 'home' && <div className="grid gap-3 sm:grid-cols-3">
            <button
              type="button"
              onClick={() => { setActiveQuranPanel('mushaf'); setIsMushafOpen(true); }}
              className="group rounded-3xl border border-amber-300/35 bg-gradient-to-br from-amber-300 to-amber-500 p-4 text-right text-slate-950 shadow-lg transition hover:-translate-y-0.5 active:scale-[.98]"
            >
              <BookOpenCheck className="mb-3 h-6 w-6" />
              <span className="block text-sm font-black">فتح المصحف الورقي</span>
              <span className="mt-1 block text-[11px] font-bold text-slate-800/75">604 صفحة بالرسم العثماني</span>
            </button>
            <button
              type="button"
              disabled={!savedBookmark}
              onClick={() => {
                if (!savedBookmark) return;
                const meta = quranMetadata.find((surah) => surah.number === savedBookmark.surahNumber);
                if (meta) void handleSelectSurah(meta, savedBookmark.ayahNumber);
              }}
              className="rounded-3xl border border-emerald-400/25 bg-[#0b2528] p-4 text-right text-white shadow-lg transition hover:border-emerald-300/60 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Bookmark className="mb-3 h-6 w-6 text-amber-300" fill={savedBookmark ? 'currentColor' : 'none'} />
              <span className="block text-sm font-black">متابعة القراءة</span>
              <span className="mt-1 block text-[11px] font-bold text-slate-300">{savedBookmark ? `سورة ${savedBookmark.surahName} · الآية ${savedBookmark.ayahNumber}` : 'احفظ موضعك أثناء القراءة'}</span>
            </button>
            <div className="rounded-3xl border border-emerald-400/20 bg-[#0b2528] p-4 text-right text-white shadow-lg">
              <ShieldCheck className="mb-3 h-6 w-6 text-emerald-300" />
              <span className="block text-sm font-black">قراءة آمنة دون إنترنت</span>
              <span className="mt-1 block text-[11px] font-bold text-slate-300">النص القرآني المحلي محفوظ داخل التطبيق</span>
            </div>
          </div>}

          {activeQuranPanel === 'mushaf' && <div className="rounded-3xl border border-amber-300/30 bg-gradient-to-br from-[#fff7df] to-[#ead7a3] p-5 text-right text-slate-900 shadow-xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold text-amber-900">الرسم العثماني · 604 صفحة · 30 جزءاً</p>
                <h4 className="mt-1 text-xl font-black text-emerald-950">المصحف الشريف</h4>
                <p className="mt-2 max-w-2xl text-xs leading-6 text-slate-700">اقرأ صفحات المصحف بتصميم قريب من المصحف الورقي، مع الانتقال بين الصفحات والسور والأجزاء، الحفظ المحلي لآخر موضع، التكبير بالسحب، والقراءة النصية المحلية عند انقطاع الشبكة.</p>
              </div>
              <button type="button" onClick={() => setIsMushafOpen(true)} className="shrink-0 rounded-2xl bg-emerald-900 px-5 py-3 text-xs font-black text-white shadow-lg">فتح المصحف الآن</button>
            </div>
          </div>}

          <div className="space-y-5">
              {activeQuranPanel === 'tools' && <QuranSciencesHub
                isEn={isEn}
                onOpenSurah={(surahNumber) => {
                  const meta = quranMetadata.find((surah) => surah.number === surahNumber);
                  if (meta) void handleSelectSurah(meta);
                }}
              />}

              {/* Quick Specific Ayah Lookup Form */}
              <div className={`${activeQuranPanel === 'tafsir' ? '' : 'hidden'} p-4 sm:p-5 bg-[#07171A] border border-emerald-500/25 rounded-3xl space-y-3`}>
            <div className="flex items-center gap-2 text-emerald-300">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <h4 className="text-xs sm:text-sm font-black">مستكشف آيات وتفاسير القرآن الفوري</h4>
            </div>
            <form onSubmit={handleManualAyahLookup} className="flex flex-wrap gap-3 items-end">
              <div className="flex flex-col gap-1 text-xs flex-1 min-w-[140px]">
                <span className="text-slate-400 font-bold">حدد السورة:</span>
                <select
                  id="lookup-surah-select"
                  value={lookupSurah}
                  onChange={(e) => setLookupSurah(Number(e.target.value))}
                  className="px-3 py-2 bg-[#030A0C] border border-emerald-500/30 rounded-xl text-xs font-bold text-white focus:outline-hidden"
                >
                  {quranMetadata.map(s => (
                    <option key={s.number} value={s.number} className="bg-[#061214] text-white">
                      {s.number}. سورة {s.name} ({s.numberOfAyahs} آية)
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1 text-xs">
                <span className="text-slate-400 font-bold">رقم الآية:</span>
                <input
                  id="lookup-ayah-input"
                  type="number"
                  min="1"
                  max={quranMetadata.find(s => s.number === lookupSurah)?.numberOfAyahs || 286}
                  value={lookupAyah}
                  onChange={(e) => setLookupAyah(Number(e.target.value))}
                  className="w-20 px-3 py-2 bg-[#030A0C] border border-emerald-500/30 rounded-xl text-xs font-bold text-center text-white focus:outline-hidden"
                />
              </div>

              <button
                id="lookup-ayah-submit-btn"
                type="submit"
                disabled={isLookingUp}
                className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-500 hover:brightness-110 text-white text-xs font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5 h-9 cursor-pointer"
              >
                {isLookingUp ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{isLookingUp ? 'جاري جلب التفسير...' : 'جلب التفسير'}</span>
              </button>
            </form>

            {/* Quick Result Drawer */}
            {lookupResult && (
              <div className="mt-3 p-4 bg-[#030A0C] border border-emerald-500/30 rounded-2xl space-y-2 text-xs leading-relaxed max-h-[300px] overflow-y-auto text-slate-200 shadow-inner">
                <div className="markdown-body text-xs leading-relaxed">
                  <ReactMarkdown>{lookupResult}</ReactMarkdown>
                </div>
              </div>
            )}
          </div>

          {/* Quick Reciter Audio Station (Play Any Surah with Any Sheikh) */}
          <div className={`${activeQuranPanel === 'audio' ? '' : 'hidden'} p-4 sm:p-5 bg-gradient-to-br from-[#0B252A] to-[#040C0E] border border-amber-500/30 rounded-3xl space-y-4 shadow-xl`}>
            <div className="flex items-center justify-between gap-3 border-b border-emerald-500/20 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-amber-500/20 text-amber-300 rounded-xl border border-amber-400/30">
                  <Headphones className="w-4 h-4" />
                </span>
                <div>
                  <h4 className="text-xs sm:text-sm font-black text-amber-300">مشغل تلاوات القرآن بأصوات كبار قراء السعودية والعالم الإسلامي</h4>
                  <p className="text-[11px] text-slate-300">اختر السورة والشيخ القارئ واستمع للتلاوة المباركة كاملة</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Select Reciter */}
              <div className="flex flex-col gap-1 text-xs">
                <span className="text-slate-300 font-bold">القارئ الشيخ:</span>
                <select
                  id="quick-reciter-select"
                  value={activeReciterId}
                  onChange={(e) => handleReciterChange(e.target.value)}
                  className="px-3 py-2.5 bg-[#030A0C] border border-emerald-500/30 rounded-xl text-xs font-bold text-amber-300 focus:outline-hidden cursor-pointer"
                >
                  <optgroup label="🕋 أئمة الحرم المكي والمسجد النبوي" className="bg-[#061214] text-emerald-400 font-bold">
                    {QURAN_RECITERS.filter(r => r.tag === 'حرم مكي' || r.tag === 'مسجد نبوي').map((r) => (
                      <option key={r.id} value={r.id} className="bg-[#061214] text-white">
                        {r.name} ({r.country})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="🇸🇦 كبار قراء المملكة العربية السعودية" className="bg-[#061214] text-emerald-400 font-bold">
                    {QURAN_RECITERS.filter(r => r.tag === 'قراء السعودية').map((r) => (
                      <option key={r.id} value={r.id} className="bg-[#061214] text-white">
                        {r.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="🌟 مشاهير القراء في العالم الإسلامي" className="bg-[#061214] text-emerald-400 font-bold">
                    {QURAN_RECITERS.filter(r => r.tag === 'مشاهير القراء').map((r) => (
                      <option key={r.id} value={r.id} className="bg-[#061214] text-white">
                        {r.name} ({r.country})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="📜 عمالقة التلاوة الكلاسيكية" className="bg-[#061214] text-emerald-400 font-bold">
                    {QURAN_RECITERS.filter(r => r.tag === 'عمالقة التلاوة').map((r) => (
                      <option key={r.id} value={r.id} className="bg-[#061214] text-white">
                        {r.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* Select Surah */}
              <div className="flex flex-col gap-1 text-xs">
                <span className="text-slate-300 font-bold">السورة الكريمة:</span>
                <select
                  id="quick-surah-select"
                  value={directPlaySurahNum}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    setDirectPlaySurahNum(num);
                    const meta = quranMetadata.find(s => s.number === num);
                    if (meta) {
                      handleSelectSurah(meta);
                    }
                  }}
                  className="px-3 py-2.5 bg-[#030A0C] border border-emerald-500/30 rounded-xl text-xs font-bold text-white focus:outline-hidden cursor-pointer"
                >
                  {quranMetadata.map(s => (
                    <option key={s.number} value={s.number} className="bg-[#061214] text-white">
                      {s.number}. سورة {s.name} ({s.numberOfAyahs} آية - {s.revelationType === 'Meccan' ? 'مكية' : 'مدنية'})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Play Button & Selected Reciter Tag */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-emerald-950/80 border border-emerald-500/30 rounded-lg text-[10px] font-bold text-emerald-300">
                  {QURAN_RECITERS.find(r => r.id === activeReciterId)?.country || 'المملكة العربية السعودية'}
                </span>
                <span className="px-2.5 py-1 bg-amber-500/15 border border-amber-400/20 rounded-lg text-[10px] font-bold text-amber-300">
                  {QURAN_RECITERS.find(r => r.id === activeReciterId)?.riwayah || 'حفص عن عاصم'}
                </span>
              </div>

              <button
                id="quick-listen-now-btn"
                type="button"
                onClick={() => {
                  const meta = quranMetadata.find(s => s.number === directPlaySurahNum);
                  if (meta) {
                    handleSelectSurah(meta);
                    setTimeout(() => {
                      if (audioRef.current) {
                        const padded = String(meta.number).padStart(3, '0');
                        const reciter = QURAN_RECITERS.find(r => r.id === activeReciterId) || QURAN_RECITERS[0];
                        audioRef.current.src = `${reciter.url}${padded}.mp3`;
                        audioRef.current.load();
                        audioRef.current.play().then(() => {
                          setIsPlaying(true);
                        }).catch(() => {});
                      }
                    }, 400);
                  }
                }}
                className="px-5 py-2.5 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:brightness-110 text-slate-950 text-xs font-black rounded-xl transition-all shadow-lg flex items-center gap-2 cursor-pointer active:scale-95"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>فتح السورة والاستماع للشيخ الآن</span>
              </button>
            </div>
          </div>
          </div>

          {/* Directory Search */}
          <div className={`${activeQuranPanel === 'ayahs' ? '' : 'hidden'} relative`}>
            <Search className="absolute right-3.5 top-3 w-4 h-4 text-emerald-400" />
            <input
              id="quran-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث باسم السورة (مثلاً: الكهف، يس، الفاتحة) أو برقمها..."
              className="w-full pr-10 pl-4 py-2.5 text-xs sm:text-sm bg-[#030A0C] border border-emerald-500/25 rounded-2xl text-white placeholder-slate-500 focus:outline-hidden focus:border-emerald-400 font-medium"
            />
          </div>

          {/* Vertical List of Surahs */}
          <div className={`${activeQuranPanel === 'ayahs' ? '' : 'hidden'} grid grid-cols-1 md:grid-cols-2 gap-3`}>
            {filteredSurahs.map((surah) => {
              return (
                <button
                  key={surah.number}
                  id={`surah-card-btn-${surah.number}`}
                  onClick={() => handleSelectSurah(surah)}
                  className="p-3.5 sm:p-4 bg-[#091B1F] border border-emerald-500/20 hover:border-emerald-400 rounded-3xl flex items-center justify-between gap-3 text-right transition-all duration-200 hover:shadow-lg group cursor-pointer"
                >
                  {/* Right side: Surah Number badge + Name + English name */}
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 bg-[#061214] text-emerald-300 font-mono text-sm font-black rounded-2xl flex items-center justify-center border border-emerald-500/30 shrink-0 group-hover:bg-emerald-600 group-hover:text-white transition-colors shadow-inner">
                      {surah.number}
                    </div>

                    <div>
                      <h4 className="text-base font-black text-white group-hover:text-emerald-300 transition-colors">
                        سورة {surah.name}
                      </h4>
                      <p className="text-xs font-mono text-slate-400 mt-0.5">
                        {surah.englishName}
                      </p>
                    </div>
                  </div>

                  {/* Left side: Surah metadata (verses count & revelation type) */}
                  <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                    <span className="px-2.5 py-1 bg-[#061214] border border-emerald-500/20 rounded-xl text-[10px] font-bold text-slate-300">
                      {surah.revelationType === 'Meccan' ? '🕋 مكية' : '🕌 مدنية'}
                    </span>
                    <span className="px-2.5 py-1 bg-emerald-950/60 text-emerald-300 border border-emerald-500/30 rounded-xl text-[10px] font-black">
                      {surah.numberOfAyahs} آيات
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* 2. Selected Surah Reader Mode */
        <div className="space-y-6">
          
          {/* Back and Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-emerald-500/20">
            <button
              id="back-to-quran-btn"
              onClick={() => setSelectedSurah(null)}
              className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة لقائمة السور</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* Font Family selector */}
              <div className="flex items-center gap-1.5 bg-[#091B1F] p-1.5 rounded-2xl border border-emerald-500/20">
                <span className="text-[10px] text-slate-400 font-bold px-1">نوع الخط:</span>
                <select
                  value={activeFontFamily}
                  onChange={(e) => setActiveFontFamily(e.target.value)}
                  className="bg-transparent text-white text-xs font-bold focus:outline-hidden cursor-pointer border-none py-0.5"
                >
                  {FONT_FAMILIES.map(font => (
                    <option key={font.id} value={font.id} className="bg-[#061214] text-white">
                      {font.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Adjustable Font sizing */}
              <div className="flex items-center gap-2 bg-[#091B1F] p-1.5 rounded-2xl border border-emerald-500/20">
                <span className="text-[10px] text-slate-400 pr-1 font-bold">الحجم:</span>
                <button
                  id="font-size-dec-btn"
                  onClick={() => changeFontSize(-2)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-black font-mono text-amber-300 px-1">{fontSize}</span>
                <button
                  id="font-size-inc-btn"
                  onClick={() => changeFontSize(2)}
                  className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Audio Player Card */}
          <div className="p-3 bg-[#091B1F] border border-emerald-500/20 rounded-2xl space-y-2 shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-500/15 pb-2">
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-emerald-600/30 text-emerald-300 rounded-xl">
                  <Headphones className="w-4 h-4" />
                </span>
                <span className="text-xs font-bold text-white">الاستماع للتلاوة العطرة بصوت كبار القراء</span>
              </div>
              
              {/* Reciter Selector */}
              <div className="flex items-center gap-2 max-w-full">
                <span className="text-[10px] text-slate-400 font-bold shrink-0">القارئ الشيخ:</span>
                <select
                  id="quran-reciter-select"
                  value={activeReciterId}
                  onChange={(e) => handleReciterChange(e.target.value)}
                  className="bg-[#030A0C] border border-emerald-500/30 text-amber-300 text-xs font-black rounded-xl px-3 py-1.5 focus:outline-hidden cursor-pointer max-w-[220px] sm:max-w-xs truncate"
                >
                  <optgroup label="🕋 أئمة الحرم المكي والمسجد النبوي" className="bg-[#061214] text-emerald-400 font-bold">
                    {QURAN_RECITERS.filter(r => r.tag === 'حرم مكي' || r.tag === 'مسجد نبوي').map((r) => (
                      <option key={r.id} value={r.id} className="bg-[#061214] text-white">
                        {r.name} ({r.country})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="🇸🇦 كبار قراء المملكة العربية السعودية" className="bg-[#061214] text-emerald-400 font-bold">
                    {QURAN_RECITERS.filter(r => r.tag === 'قراء السعودية').map((r) => (
                      <option key={r.id} value={r.id} className="bg-[#061214] text-white">
                        {r.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="🌟 مشاهير القراء في العالم الإسلامي" className="bg-[#061214] text-emerald-400 font-bold">
                    {QURAN_RECITERS.filter(r => r.tag === 'مشاهير القراء').map((r) => (
                      <option key={r.id} value={r.id} className="bg-[#061214] text-white">
                        {r.name} ({r.country})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="📜 عمالقة التلاوة الكلاسيكية" className="bg-[#061214] text-emerald-400 font-bold">
                    {QURAN_RECITERS.filter(r => r.tag === 'عمالقة التلاوة').map((r) => (
                      <option key={r.id} value={r.id} className="bg-[#061214] text-white">
                        {r.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>

            {/* Controls, progress bar and volume */}
            <div className="flex flex-col md:flex-row items-center gap-2 justify-between" dir="rtl">
              
              {/* Main Play/Pause & Navigation block */}
              <div className="flex items-center gap-1.5 sm:gap-2 w-full md:w-auto justify-start flex-wrap">
                {/* Prev Surah */}
                <button
                  id="audio-prev-surah-btn"
                  type="button"
                  title="السورة السابقة"
                  onClick={handlePrevSurah}
                  className="p-2.5 rounded-xl bg-[#040C0E] hover:bg-emerald-950 border border-emerald-500/20 text-slate-300 hover:text-emerald-300 transition-colors cursor-pointer active:scale-95"
                >
                  <SkipBack className="w-4 h-4" />
                </button>

                {/* Rewind 10s */}
                <button
                  id="audio-rewind-10-btn"
                  type="button"
                  title="رجوع 10 ثواني"
                  onClick={() => skipTime(-10)}
                  className="p-2.5 rounded-xl bg-[#040C0E] hover:bg-emerald-950 border border-emerald-500/20 text-slate-300 hover:text-emerald-300 transition-colors cursor-pointer text-xs font-black flex items-center gap-1 active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="text-[10px] font-mono">10</span>
                </button>

                {/* Play / Pause button */}
                <button
                  type="button"
                  onClick={handlePlayPause}
                  disabled={isAudioLoading}
                  className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-lg hover:scale-105 active:scale-95 text-white cursor-pointer ${
                    isPlaying 
                      ? 'bg-amber-500 hover:bg-amber-600' 
                      : 'bg-emerald-600 hover:bg-emerald-500'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {isAudioLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="w-5 h-5 fill-white" />
                  ) : (
                    <Play className="w-5 h-5 fill-white translate-x-[-1px]" />
                  )}
                </button>

                {/* Forward 10s */}
                <button
                  id="audio-forward-10-btn"
                  type="button"
                  title="تقديم 10 ثواني"
                  onClick={() => skipTime(10)}
                  className="p-2.5 rounded-xl bg-[#040C0E] hover:bg-emerald-950 border border-emerald-500/20 text-slate-300 hover:text-emerald-300 transition-colors cursor-pointer text-xs font-black flex items-center gap-1 active:scale-95"
                >
                  <span className="text-[10px] font-mono">10</span>
                  <RotateCw className="w-3.5 h-3.5" />
                </button>

                {/* Next Surah */}
                <button
                  id="audio-next-surah-btn"
                  type="button"
                  title="السورة التالية"
                  onClick={handleNextSurah}
                  className="p-2.5 rounded-xl bg-[#040C0E] hover:bg-emerald-950 border border-emerald-500/20 text-slate-300 hover:text-emerald-300 transition-colors cursor-pointer active:scale-95"
                >
                  <SkipForward className="w-4 h-4" />
                </button>

                {/* Speed & Repeat */}
                <div className="flex items-center gap-1.5 mr-1">
                  <button
                    id="audio-speed-btn"
                    type="button"
                    title="سرعة التلاوة"
                    onClick={cyclePlaybackRate}
                    className="px-2.5 py-1.5 rounded-xl bg-[#040C0E] hover:bg-emerald-950 border border-emerald-500/20 text-[10px] font-black text-amber-300 transition-colors cursor-pointer"
                  >
                    {playbackRate}x
                  </button>
                  <button
                    id="audio-loop-btn"
                    type="button"
                    title="تكرار السورة"
                    onClick={() => setIsLooping(!isLooping)}
                    className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                      isLooping 
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-black' 
                        : 'bg-[#040C0E] text-slate-400 border-emerald-500/20 hover:text-white'
                    }`}
                  >
                    <Repeat className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex flex-col text-right pr-2">
                  <span className="text-[10px] font-bold text-slate-400">حالة التلاوة</span>
                  <span className="text-xs font-black text-white">
                    {isAudioLoading ? 'جاري التحميل...' : isPlaying ? 'يُرتل الآن...' : audioError ? 'تعذر التحميل' : 'جاهز للاستماع'}
                  </span>
                </div>
              </div>

              {/* Progress Bar block */}
              <div className="flex items-center gap-3 w-full flex-1">
                <span className="text-[10px] font-mono text-slate-400 min-w-[35px] text-left">
                  {formatTime(currentTime)}
                </span>
                
                <input
                  type="range"
                  min="0"
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleProgressChange}
                  disabled={isAudioLoading || !duration}
                  className="flex-1 h-2 rounded-lg appearance-none bg-[#030A0C] accent-emerald-400 cursor-pointer disabled:opacity-50"
                />

                <span className="text-[10px] font-mono text-slate-400 min-w-[35px] text-right">
                  {formatTime(duration)}
                </span>
              </div>

              {/* Volume block */}
              <div className="flex items-center gap-2 border-r border-emerald-500/20 pr-3 mr-1 w-full md:w-32 justify-end md:justify-start">
                <button
                  type="button"
                  onClick={toggleMute}
                  className="text-slate-400 hover:text-emerald-400 p-1.5 rounded-lg cursor-pointer"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4 text-rose-400" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-20 h-1.5 rounded-lg appearance-none bg-[#030A0C] accent-emerald-400 cursor-pointer"
                />
              </div>

            </div>

            {/* Error or Fallback Status Notice */}
            {usingFallback && !audioError && (
              <div className="flex items-center justify-between px-3.5 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-300">
                <span>⚡ تم تفعيل خادم التلاوة الاحتياطي فائق السرعة لضمان استمرار الاستماع بدون انقطاع.</span>
              </div>
            )}
            {audioError && (
              <div className="flex items-center justify-between px-3.5 py-2 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-300">
                <span>⚠️ تعذر تشغيل هذا القارئ حالياً بسبب ضغط الخادم. يمكنك التبديل لقارئ آخر أو إعادة المحاولة.</span>
                <button
                  type="button"
                  onClick={() => {
                    setAudioError(false);
                    handleAudioError();
                  }}
                  className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg text-[10px] cursor-pointer"
                >
                  إعادة المحاولة
                </button>
              </div>
            )}
          </div>

          {/* Tafsir results display */}
          {isLoadingTafsir && (
            <div className="p-5 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center justify-center gap-3 animate-pulse">
              <Sparkles className="w-5 h-5 text-amber-400 animate-spin" />
              <p className="text-xs font-bold text-amber-300">
                جاري تحميل نص التفسير من المصدر الموثق...
              </p>
            </div>
          )}

          {tafsirResult && (
            <div className="p-5 bg-[#091B1F] border border-emerald-500/25 rounded-3xl space-y-3 shadow-xl">
              <div className="flex items-center justify-between border-b border-emerald-500/15 pb-2">
                <div className="flex items-center gap-2">
                  <BookOpenCheck className="w-5 h-5 text-amber-400" />
                  <h4 className="text-sm font-black text-amber-300">
                    {activeTafsirAyah ? `تفسير الآية رقم ${activeTafsirAyah}` : `تفسير وبيان سورة ${selectedSurah.name}`}
                  </h4>
                </div>
                <button
                  id="clear-tafsir-btn"
                  onClick={() => {
                    setTafsirResult(null);
                    setActiveTafsirAyah(null);
                  }}
                  className="text-xs text-rose-400 hover:text-rose-300 font-bold cursor-pointer"
                >
                  إغلاق التفسير
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px]">
                <span className="text-slate-400 font-bold">اختر المصدر:</span>
                {(Object.keys(TAFSIR_SOURCES) as Array<'saadi' | 'ibn-kathir'>).map((sourceId) => (
                  <button
                    key={sourceId}
                    type="button"
                    onClick={() => {
                      setActiveTafsirSource(sourceId);
                      setTafsirResult(null);
                    }}
                    className={`px-3 py-1.5 rounded-xl border font-bold cursor-pointer transition-colors ${activeTafsirSource === sourceId ? 'bg-amber-500 text-slate-950 border-amber-400' : 'bg-[#030A0C] text-emerald-300 border-emerald-500/25'}`}
                  >
                    {TAFSIR_SOURCES[sourceId].label}
                  </button>
                ))}
              </div>

              {/* Render Tafsir markdown */}
              <div className="markdown-body text-xs text-slate-200 leading-relaxed max-h-[400px] overflow-y-auto pr-1">
                <ReactMarkdown>{tafsirResult}</ReactMarkdown>
              </div>
            </div>
          )}

          {/* Compact Mushaf-style text page: verses flow together instead of separate cards. */}
          <div className="quran-mushaf-page rounded-[1.5rem] border border-amber-200/20 bg-[#fffdf7] dark:bg-[#111b1a] text-[#17211d] dark:text-[#f5eddc] shadow-lg overflow-hidden">
            <div className="px-4 sm:px-7 py-4 border-b border-amber-900/15 dark:border-emerald-400/15 text-center">
              <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">صفحة قراءة المصحف</p>
              <h3 className="mt-1 text-xl sm:text-2xl font-black text-emerald-950 dark:text-amber-200">سورة {selectedSurah.name}</h3>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{selectedSurah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} • {selectedSurah.numberOfAyahs} آيات • رواية حفص عن عاصم</p>
            </div>

            <div className="px-4 sm:px-8 py-5 sm:py-8 text-center">
              {isLoadingSurahText ? (
                <div className="py-10 flex items-center justify-center gap-3 text-emerald-700 dark:text-emerald-300">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  <p className="text-xs font-bold">جاري تحميل النص القرآني الشريف...</p>
                </div>
              ) : selectedSurah.ayahs && selectedSurah.ayahs.length > 0 ? (
                <>
                  {selectedSurah.number !== 1 && selectedSurah.number !== 9 && (
                    <p className={`mb-5 text-xl sm:text-2xl ${activeFontClass} text-amber-700 dark:text-amber-300`}>
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </p>
                  )}
                  <p
                    className={`${activeFontClass} text-center leading-[2.35] sm:leading-[2.45] text-emerald-950 dark:text-slate-100 select-text`}
                    style={{ fontSize: `${Math.max(20, Math.min(fontSize, 30))}px` }}
                  >
                    {selectedSurah.ayahs.map((ayah) => {
                      const ayahKey = `${selectedSurah.number}:${ayah.number}`;
                      const isFavorite = favoriteAyahs.includes(ayahKey);
                      const isBookmark = savedBookmark?.surahNumber === selectedSurah.number && savedBookmark.ayahNumber === ayah.number;
                      return (
                        <React.Fragment key={ayah.number}>
                          <span
                            id={`ayah-${ayah.number}`}
                            className={`inline select-text ${isBookmark ? 'rounded-md bg-amber-200/60 px-1 dark:bg-amber-300/15' : ''}`}
                            onPointerDown={() => startAyahPress(ayah)}
                            onPointerUp={cancelAyahPress}
                            onPointerLeave={cancelAyahPress}
                            onContextMenu={(event) => { event.preventDefault(); setContextAyah({ number: ayah.number, text: ayah.text }); }}
                          >{ayah.text}</span>{' '}
                          <span className="inline-flex align-middle items-center gap-0.5 mx-1">
                            <span className="inline-flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 rounded-full border border-emerald-700/40 dark:border-amber-300/40 text-[10px] sm:text-xs font-bold text-emerald-800 dark:text-amber-200">{ayah.number}</span>
                            <button type="button" onClick={() => handleSaveBookmark(selectedSurah.number, ayah.number, selectedSurah.name)} className={`rounded-md p-1 ${isBookmark ? 'text-amber-600' : 'text-slate-500 hover:text-amber-600'}`} aria-label={`حفظ موضع سورة ${selectedSurah.name} الآية ${ayah.number}`} title="حفظ موضع القراءة"><Bookmark className="h-3 w-3" fill={isBookmark ? 'currentColor' : 'none'} /></button>
                            <button type="button" onClick={() => handleToggleAyahFavorite(selectedSurah.number, ayah.number, ayah.text)} className={`rounded-md p-1 ${isFavorite ? 'text-amber-500' : 'text-slate-500 hover:text-amber-500'}`} aria-label={`${isFavorite ? 'إزالة' : 'إضافة'} الآية إلى المفضلة`} title="مفضلة"><Star className="h-3 w-3" fill={isFavorite ? 'currentColor' : 'none'} /></button>
                          </span>{' '}
                        </React.Fragment>
                      );
                    })}
                  </p>
                  {contextAyah && (
                    <div className="mx-auto mt-5 max-w-xl rounded-2xl border border-amber-700/25 bg-amber-50 p-3 text-right text-slate-900 shadow-xl dark:border-emerald-400/25 dark:bg-emerald-950 dark:text-white">
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="text-xs font-black">خيارات الآية {contextAyah.number}</span>
                        <button type="button" onClick={() => setContextAyah(null)} className="text-xs text-slate-500">إغلاق</button>
                      </div>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
                        <button type="button" onClick={() => { void handleFetchAyahTafsir(selectedSurah.number, selectedSurah.name, contextAyah.number); setContextAyah(null); }} className="rounded-xl bg-emerald-800 px-2 py-2 text-[11px] font-bold text-white">التفسير</button>
                        <button type="button" onClick={() => { void handlePlayPause(); setContextAyah(null); }} className="rounded-xl bg-sky-600 px-2 py-2 text-[11px] font-bold text-white">استماع</button>
                        <button type="button" onClick={() => handleToggleAyahFavorite(selectedSurah.number, contextAyah.number, contextAyah.text)} className="rounded-xl bg-amber-500 px-2 py-2 text-[11px] font-bold text-slate-950">المفضلة</button>
                        <button type="button" onClick={() => handleSaveBookmark(selectedSurah.number, contextAyah.number, selectedSurah.name)} className="rounded-xl border border-amber-700/30 px-2 py-2 text-[11px] font-bold">علامة</button>
                        <button type="button" onClick={() => handleCopyAyah(selectedSurah.name, contextAyah.number, contextAyah.text)} className="rounded-xl border border-amber-700/30 px-2 py-2 text-[11px] font-bold">نسخ</button>
                        <button type="button" onClick={() => handleShareAyah(selectedSurah.name, contextAyah.number, contextAyah.text)} className="rounded-xl border border-amber-700/30 px-2 py-2 text-[11px] font-bold">مشاركة</button>
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <div className="py-8 text-center">
                  <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
                  <p className="text-xs font-bold">تعذر تحميل نص السورة حاليًا</p>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2 px-4 sm:px-7 py-3 border-t border-amber-900/15 dark:border-emerald-400/15 bg-amber-50/60 dark:bg-emerald-950/30">
              <button type="button" onClick={() => handleFetchSurahTafsir(selectedSurah.number, selectedSurah.name)} className="px-3 py-2 rounded-xl bg-emerald-800 text-white text-[11px] font-bold inline-flex items-center gap-1.5"><BookOpenCheck className="w-3.5 h-3.5 text-amber-300" />تفسير السورة</button>
              {savedBookmark && <span className="px-3 py-2 rounded-xl border border-amber-700/30 text-amber-800 dark:text-amber-200 text-[11px] font-bold inline-flex items-center gap-1.5"><Bookmark className="w-3.5 h-3.5" fill="currentColor" />محفوظ: الآية {savedBookmark.ayahNumber}</span>}
              <button type="button" onClick={() => setIsMushafOpen(true)} className="px-3 py-2 rounded-xl border border-amber-600/30 text-amber-800 dark:text-amber-200 text-[11px] font-bold inline-flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" />صفحات المصحف الكاملة</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
