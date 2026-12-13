'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Github, Languages, Mic, Square, Volume2, Youtube } from 'lucide-react';

const PHRASES = [
  {
    id: 'medical-help',
    domain: 'Medical Triage',
    english: 'I need a doctor, please check my blood pressure.',
    translations: {
      Kannada: 'ನನಗೆ ವೈದ್ಯರ ಅಗತ್ಯವಿದೆ, ದಯವಿಟ್ಟು ನನ್ನ ರಕ್ತದೊತ್ತಡವನ್ನು ಪರೀಕ್ಷಿಸಿ.',
      Hindi: 'मुझे डॉक्टर की ज़रूरत है, कृपया मेरा रक्तचाप जांचें।',
      Tamil: 'எனக்கு மருத்துவர் தேவை, தயவுசெய்து என் இரத்த அழுத்தத்தை பரிசோதிக்கவும்.',
      Telugu: 'నాకు డాక్టర్ కావాలి, దయచేసి నా రక్తపోటును తనిఖీ చేయండి.',
      Malayalam: 'എനിക്ക് ഡോക്ടറെ ആവശ്യമുണ്ട്, ദയവായി എന്റെ രക്തസമ്മർദ്ദം പരിശോധിക്കൂ.',
      Bengali: 'আমার একজন ডাক্তার দরকার, অনুগ্রহ করে আমার রক্তচাপ পরীক্ষা করুন।',
      Marathi: 'मला डॉक्टरांची गरज आहे, कृपया माझा रक्तदाब तपासा.',
    },
  },
  {
    id: 'civic-transit',
    domain: 'Civic & Transit',
    english: 'Where is the nearest bus station to the railway junction?',
    translations: {
      Kannada: 'ರೈಲ್ವೆ ಜಂಕ್ಷನ್‌ಗೆ ಹತ್ತಿರದ ಬಸ್ ನಿಲ್ದಾಣ ಎಲ್ಲಿದೆ?',
      Hindi: 'रेलवे जंक्शन के लिए सबसे नज़दीकी बस स्टेशन कहाँ है?',
      Tamil: 'ரயில்வே சந்திப்புக்கு அருகிலுள்ள பேருந்து நிலையம் எங்கே உள்ளது?',
      Telugu: 'రైల్వే జంక్షన్‌కు సమీపంలో ఉన్న బస్ స్టేషన్ ఎక్కడ ఉంది?',
      Malayalam: 'റെയിൽവേ ജംഗ്ഷനിലേക്കുള്ള ഏറ്റവും അടുത്ത ബസ് സ്റ്റേഷൻ എവിടെയാണ്?',
      Bengali: 'রেলওয়ে জংশনের নিকটতম বাস স্টেশন কোথায়?',
      Marathi: 'रेल्वे जंक्शनजवळचे सर्वात जवळचे बस स्थानक कुठे आहे?',
    },
  },
  {
    id: 'aac-daily',
    domain: 'AAC Quick Need',
    english: 'Please speak slowly, I am using voice assistance.',
    translations: {
      Kannada: 'ದಯವಿಟ್ಟು ನಿಧಾನವಾಗಿ ಮಾತನಾಡಿ, ನಾನು ಧ್ವನಿ ಸಹಾಯವನ್ನು ಬಳಸುತ್ತಿದ್ದೇನೆ.',
      Hindi: 'कृपया धीरे बोलें, मैं वॉइस सहायता का उपयोग कर रहा हूँ।',
      Tamil: 'தயவுசெய்து மெதுவாகப் பேசுங்கள், நான் குரல் உதவியைப் பயன்படுத்துகிறேன்.',
      Telugu: 'దయచేసి నెమ్మదిగా మాట్లాడండి, నేను వాయిస్ సహాయాన్ని ఉపయోగిస్తున్నాను.',
      Malayalam: 'ദയവായി പതുക്കെ സംസാരിക്കൂ, ഞാൻ വോയ്‌സ് സഹായം ഉപയോഗിക്കുകയാണ്.',
      Bengali: 'অনুগ্রহ করে ধীরে বলুন, আমি ভয়েস সহায়তা ব্যবহার করছি।',
      Marathi: 'कृपया हळू बोला, मी व्हॉइस सहाय्य वापरत आहे।',
    },
  },
] as const;

const SCHEDULED_22 = [
  'Assamese', 'Bengali', 'Bodo', 'Dogri', 'Gujarati', 'Hindi', 'Kannada', 'Kashmiri',
  'Konkani', 'Maithili', 'Malayalam', 'Manipuri', 'Marathi', 'Nepali', 'Odia', 'Punjabi',
  'Sanskrit', 'Santali', 'Sindhi', 'Tamil', 'Telugu', 'Urdu',
];

const LANG_CODES: Record<string, string> = {
  Kannada: 'kn-IN',
  Hindi: 'hi-IN',
  Tamil: 'ta-IN',
  Telugu: 'te-IN',
  Malayalam: 'ml-IN',
  Bengali: 'bn-IN',
  Marathi: 'mr-IN',
};

const ESPEAK_DATA_CDN = 'https://cdn.jsdelivr.net/npm/@echogarden/espeak-ng-emscripten@0.3.5/';
const LANG_ISO: Record<string, string> = {
  Kannada: 'kn',
  Hindi: 'hi',
  Tamil: 'ta',
  Telugu: 'te',
  Malayalam: 'ml',
  Bengali: 'bn',
  Marathi: 'mr',
};

type SupportedLang = keyof (typeof PHRASES)[0]['translations'];

export default function VoxeraDemoPage() {
  const [selectedPhraseId, setSelectedPhraseId] = useState<string>(PHRASES[0].id);
  const [selectedLang, setSelectedLang] = useState<SupportedLang>('Kannada');
  const [sourceText, setSourceText] = useState<string>(PHRASES[0].english);
  const [customTranslation, setCustomTranslation] = useState<string>(PHRASES[0].translations.Kannada);
  const [translating, setTranslating] = useState(false);
  const [rawTranscript, setRawTranscript] = useState(
    'uhm basically like I need a doctor uh please check my blood pressure you know'
  );
  const [speaking, setSpeaking] = useState(false);
  const [audioStatus, setAudioStatus] = useState<string>('Ready — type custom text or pick a preset, then click Speak.');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const espeakWorkerRef = useRef<{
    set_voice: (lang: string, name: string, gender: number, age: number, variant: number) => void;
    get_samplerate: () => number;
    synthesize: (text: string, cb: (samples: Int16Array) => number) => void;
  } | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
  }, []);

  const cleanedTranscript = useMemo(() => {
    return rawTranscript
      .replace(/\b(uhm+|uh+|um+|like|basically|you know|actually)\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }, [rawTranscript]);

  const translateText = async (text: string, targetLang: SupportedLang) => {
    const trimmed = text.trim();
    if (!trimmed) {
      setCustomTranslation('—');
      return;
    }

    const preset = PHRASES.find((p) => p.english.toLowerCase() === trimmed.toLowerCase());
    if (preset) {
      setCustomTranslation(preset.translations[targetLang]);
      return;
    }

    setTranslating(true);
    try {
      const iso = LANG_ISO[targetLang] ?? 'hi';
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(trimmed)}&langpair=en|${iso}`
      );
      if (!res.ok) throw new Error('Translation API unavailable');
      const json = (await res.json()) as { responseData?: { translatedText?: string } };
      const translated = json?.responseData?.translatedText;
      setCustomTranslation(translated || trimmed);
    } catch {
      setCustomTranslation(`${trimmed} (offline fallback — external translator unreachable)`);
    } finally {
      setTranslating(false);
    }
  };

  const selectPreset = (id: string) => {
    const preset = PHRASES.find((p) => p.id === id) ?? PHRASES[0];
    setSelectedPhraseId(preset.id);
    setSourceText(preset.english);
    setCustomTranslation(preset.translations[selectedLang]);
  };

  const selectLanguage = (lang: SupportedLang) => {
    setSelectedLang(lang);
    void translateText(sourceText, lang);
  };

  const stopAudio = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.stop();
      } catch {
        // Ignore already stopped
      }
      activeSourceRef.current = null;
    }
    setSpeaking(false);
  };

  const speakWithEspeakWasm = async (text: string, voiceCode: string) => {
    setAudioStatus(`Loading eSpeak-NG WASM voice (${voiceCode})...`);
    if (!espeakWorkerRef.current) {
      const dynamicImport = new Function('u', 'return import(u)') as (u: string) => Promise<{
        default: (opts?: { locateFile?: (p: string) => string }) => Promise<{
          eSpeakNGWorker: new () => NonNullable<typeof espeakWorkerRef.current>;
        }>;
      }>;
      const mod = await dynamicImport(`${ESPEAK_DATA_CDN}espeak-ng.js`);
      const instance = await mod.default({
        locateFile: (file: string) => `${ESPEAK_DATA_CDN}${file}`,
      });
      espeakWorkerRef.current = new instance.eSpeakNGWorker();
    }

    const worker = espeakWorkerRef.current;
    worker.set_voice(voiceCode, '', 0, 0, 0);
    const chunks: Int16Array[] = [];
    worker.synthesize(text, (samples: Int16Array) => {
      chunks.push(new Int16Array(samples));
      return 0;
    });

    const totalSamples = chunks.reduce((sum, c) => sum + c.length, 0);
    if (totalSamples === 0) {
      setAudioStatus(`eSpeak-NG produced no audio for "${text}".`);
      return;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') await ctx.resume();

    const sampleRate = worker.get_samplerate() || 22050;
    const buffer = ctx.createBuffer(1, totalSamples, sampleRate);
    const channel = buffer.getChannelData(0);
    let offset = 0;
    for (const chunk of chunks) {
      for (let i = 0; i < chunk.length; i++) {
        channel[offset++] = chunk[i] / 32768;
      }
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    activeSourceRef.current = source;
    setSpeaking(true);
    setAudioStatus(`Playing in ${voiceCode} via in-browser eSpeak-NG WebAssembly.`);
    source.onended = () => {
      if (activeSourceRef.current === source) activeSourceRef.current = null;
      setSpeaking(false);
    };
    source.start();
  };

  const speakText = (text: string, langCode: string) => {
    stopAudio();
    const trimmed = text.trim();
    if (!trimmed) return;

    const availableVoices =
      typeof window !== 'undefined' && 'speechSynthesis' in window
        ? voices.length
          ? voices
          : window.speechSynthesis.getVoices()
        : [];
    const langPrefix = langCode.split('-')[0].toLowerCase();
    const exactVoice = availableVoices.find(
      (v) =>
        v.lang.toLowerCase() === langCode.toLowerCase() ||
        v.lang.toLowerCase().startsWith(langPrefix)
    );

    if (exactVoice) {
      const utterance = new SpeechSynthesisUtterance(trimmed);
      utterance.voice = exactVoice;
      utterance.lang = exactVoice.lang;
      utterance.rate = 0.95;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => {
        setSpeaking(false);
        void speakWithEspeakWasm(trimmed, langPrefix);
      };
      setAudioStatus(`Speaking via browser voice "${exactVoice.name}" (${exactVoice.lang}).`);
      window.speechSynthesis.speak(utterance);
      return;
    }

    // Reliable cross-platform fallback (works on Ubuntu Linux Chrome where speechSynthesis has 0 voices)
    void speakWithEspeakWasm(trimmed, langPrefix);
  };

  return (
    <main className="min-h-screen bg-[#0a0a0f] text-[#f7f8f2] px-5 py-8 sm:px-10">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#aeb3a5] hover:text-[#d7ff00]"
          >
            <ArrowLeft size={15} /> Back to portfolio
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://www.youtube.com/watch?v=PSjTkyVPiX0"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-[#d7ff00]/60 bg-[#d7ff00]/10 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#d7ff00] hover:bg-[#d7ff00] hover:text-[#0a0a0f]"
            >
              <Youtube size={13} /> Watch Full Walkthrough <ArrowUpRight size={12} />
            </a>
            <a
              href="https://github.com/BezaleelPaul/voxera"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-white/20 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] hover:border-[#d7ff00] hover:text-[#d7ff00]"
            >
              <Github size={13} /> Repo <ArrowUpRight size={12} />
            </a>
          </div>
        </header>

        <section className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#d7ff00]">
              VOXERA / VOICE-FIRST MULTILINGUAL PROTOTYPE
            </p>
            <h1 className="mt-3 font-[var(--display)] text-5xl uppercase leading-[0.9] tracking-tight sm:text-7xl">
              22 INDIAN LANGUAGES.{' '}
              <span className="stripe-accent-text">ONE VOICE</span> FLOW.
            </h1>
          </div>
          <p className="text-sm leading-relaxed text-[#aeb3a5] lg:col-span-4">
            Interactive browser preview of VOXERA&apos;s custom text-to-speech, live translation, and transcript
            filler-cleanup pipeline. Full FastAPI + Flutter + eSpeak-NG stack runs via Docker.
          </p>
        </section>

        {/* Interactive Custom Type + Phrasebook + TTS */}
        <section className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 border border-white/15 bg-[#101016] p-6 lg:col-span-7">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#d7ff00]">
                1. CUSTOM INPUT, TRANSLATION &amp; VOICE OUTPUT
              </p>
              <Languages size={15} className="text-[#d7ff00]" />
            </div>

            <div className="flex flex-wrap gap-2">
              {PHRASES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectPreset(item.id)}
                  className={`border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] ${
                    selectedPhraseId === item.id && sourceText === item.english
                      ? 'border-[#d7ff00] bg-[#d7ff00] font-bold text-[#0a0a0f]'
                      : 'border-white/20 text-[#aeb3a5] hover:border-white/40'
                  }`}
                >
                  {item.domain}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(PHRASES[0].translations) as SupportedLang[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => selectLanguage(lang)}
                  className={`border px-2.5 py-1 font-mono text-[10px] ${
                    selectedLang === lang
                      ? 'border-[#d7ff00] bg-[#d7ff00]/15 text-[#d7ff00]'
                      : 'border-white/15 text-[#aeb3a5] hover:border-white/35'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>

            <div className="space-y-3 border border-white/10 bg-[#0a0a0f] p-5">
              <label className="block">
                <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-[#aeb3a5]">
                  ENGLISH SOURCE (TYPE ANY CUSTOM MESSAGE)
                </span>
                <textarea
                  rows={2}
                  value={sourceText}
                  onChange={(e) => {
                    setSelectedPhraseId('custom');
                    setSourceText(e.target.value);
                  }}
                  placeholder="Type anything to translate and speak..."
                  className="mt-2 w-full border border-white/15 bg-[#101016] p-2.5 text-sm text-[#f7f8f2] focus:border-[#d7ff00] focus:outline-none"
                />
              </label>

              <div className="border-t border-white/10 pt-3">
                <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-[#d7ff00]">
                  {selectedLang.toUpperCase()} ({LANG_CODES[selectedLang]})
                </span>
                <p className="mt-1 text-lg font-medium text-[#f7f8f2]">
                  {translating ? 'Translating...' : customTranslation}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void translateText(sourceText, selectedLang)}
                  className="border border-white/25 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#f7f8f2] hover:border-[#d7ff00] hover:text-[#d7ff00]"
                >
                  Translate
                </button>
                <button
                  type="button"
                  onClick={() => speakText(customTranslation, LANG_CODES[selectedLang])}
                  className="inline-flex items-center gap-2 bg-[#d7ff00] px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#0a0a0f]"
                >
                  <Volume2 size={14} /> {speaking ? 'Speaking...' : `Speak (${selectedLang})`}
                </button>
                <button
                  type="button"
                  onClick={() => speakText(sourceText, 'en-US')}
                  className="inline-flex items-center gap-2 border border-[#d7ff00]/50 px-3.5 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#d7ff00]"
                >
                  <Volume2 size={14} /> Speak English
                </button>
                {speaking && (
                  <button
                    type="button"
                    onClick={stopAudio}
                    className="inline-flex items-center gap-1.5 border border-white/25 px-3 py-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#aeb3a5]"
                  >
                    <Square size={12} /> Stop
                  </button>
                )}
              </div>
              <p className="font-mono text-[10px] leading-relaxed text-[#aeb3a5]">{audioStatus}</p>
            </div>
          </div>

          {/* Filler Cleanup Pipeline */}
          <div className="space-y-5 border border-white/15 bg-[#101016] p-6 lg:col-span-5">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#d7ff00]">
                2. VOICE-FLOW FILLER CLEANUP
              </p>
              <Mic size={15} className="text-[#d7ff00]" />
            </div>
            <label className="block space-y-2">
              <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-[#aeb3a5]">
                RAW SPEECH TRANSCRIPT (EDIT TO TEST)
              </span>
              <textarea
                rows={3}
                value={rawTranscript}
                onChange={(e) => setRawTranscript(e.target.value)}
                className="w-full border border-white/15 bg-[#0a0a0f] p-3 font-mono text-xs text-[#f7f8f2] focus:border-[#d7ff00] focus:outline-none"
              />
            </label>
            <div className="border border-white/10 bg-[#0a0a0f] p-4">
              <span className="block font-mono text-[9px] uppercase tracking-[0.12em] text-[#d7ff00]">
                NORMALIZED STRUCTURED OUTPUT
              </span>
              <p className="mt-2 font-mono text-xs leading-relaxed text-[#f7f8f2]">
                {cleanedTranscript || '—'}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!cleanedTranscript) return;
                  setSelectedPhraseId('custom');
                  setSourceText(cleanedTranscript);
                  void translateText(cleanedTranscript, selectedLang);
                }}
                className="mt-3 border border-white/20 px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#aeb3a5] hover:border-[#d7ff00] hover:text-[#d7ff00]"
              >
                Send Cleaned Text to Translator ↑
              </button>
            </div>

            <div>
              <span className="mb-2 block font-mono text-[9px] uppercase tracking-[0.12em] text-[#aeb3a5]">
                22 SCHEDULED INDIAN LANGUAGES SUPPORTED IN BACKEND
              </span>
              <div className="flex flex-wrap gap-1.5">
                {SCHEDULED_22.map((lang) => (
                  <span
                    key={lang}
                    className="border border-white/10 bg-[#0a0a0f] px-2 py-0.5 font-mono text-[9px] text-[#aeb3a5]"
                  >
                    {lang}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 font-mono text-[10px] uppercase tracking-[0.12em] text-[#aeb3a5]">
          <span>VOXERA · SCALER × WISPR FLOW PROTOTYPE</span>
          <Link href="/projects/" className="inline-flex items-center gap-1 hover:text-[#d7ff00]">
            ALL PROJECTS <ArrowUpRight size={12} />
          </Link>
        </footer>
      </div>
    </main>
  );
}
