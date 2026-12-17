import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AppWindow,
  ArrowRight,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { BrandMark } from './components/BrandMark';
import {
  APPS_COPY,
  DEFAULT_STUDIO_APPS,
  IMPACT_PILLARS,
  Language,
  STUDIO_COPY,
  StudioAppEntry,
} from './data/studioContent';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const LOCAL_APPS_STORAGE_KEY = 'haldertechlabs_custom_apps_v1';

function extractHostname(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./i, '');
  } catch {
    return rawUrl;
  }
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

const MAX_CV_BYTES = 8 * 1024 * 1024;
const ALLOWED_CV_EXT_RE = /\.(pdf|doc|docx|png|jpe?g)$/i;

export default function App() {
  const [language, setLanguage] = useState<Language>('en');

  // CV upload state
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [isDraggingCv, setIsDraggingCv] = useState(false);
  const [selectedRoleNote, setSelectedRoleNote] = useState<string | null>(null);
  const [heroVisualError, setHeroVisualError] = useState(false);
  const [portraitError, setPortraitError] = useState(false);
  const [aboutPhotoErrors, setAboutPhotoErrors] = useState<Record<string, boolean>>({});
  const [revealedCeoPhotos, setRevealedCeoPhotos] = useState<Record<string, boolean>>({});
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fallbackGmailUrl, setFallbackGmailUrl] = useState<string | null>(null);
  const [submittedCv, setSubmittedCv] = useState<{
    fileName: string;
    fileSizeLabel: string;
    roleNote: string | null;
    gmailComposeUrl: string;
  } | null>(null);

  // Websites & Apps Hub state
  const [customApps, setCustomApps] = useState<StudioAppEntry[]>([]);
  const [appFilter, setAppFilter] = useState<'all' | 'website' | 'app'>('all');
  const [showAddAppForm, setShowAddAppForm] = useState(false);
  const [newAppName, setNewAppName] = useState('');
  const [newAppCategory, setNewAppCategory] = useState<'website' | 'app'>('website');
  const [newAppUrl, setNewAppUrl] = useState('');
  const [newAppDescription, setNewAppDescription] = useState('');
  const [newAppError, setNewAppError] = useState<string | null>(null);
  const [isSavingApp, setIsSavingApp] = useState(false);
  const [copiedAppId, setCopiedAppId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.lang = language === 'bn' ? 'bn' : 'en';
  }, [language]);

  useEffect(() => {
    let active = true;
    const loadApps = async () => {
      try {
        const res = await fetch('/api/apps');
        if (res.ok) {
          const data = (await res.json()) as { ok?: boolean; items?: StudioAppEntry[] };
          if (active && data.ok && Array.isArray(data.items)) {
            setCustomApps(data.items);
            return;
          }
        }
      } catch {
        // Fallback to localStorage when running without server persistence
      }

      try {
        const cached = window.localStorage.getItem(LOCAL_APPS_STORAGE_KEY);
        if (active && cached) {
          const parsed = JSON.parse(cached) as unknown;
          if (Array.isArray(parsed)) {
            setCustomApps(parsed as StudioAppEntry[]);
          }
        }
      } catch {
        // Ignore malformed localStorage cache
      }
    };

    loadApps();
    return () => {
      active = false;
    };
  }, []);

  const allStudioApps: StudioAppEntry[] = [...DEFAULT_STUDIO_APPS, ...customApps];
  const filteredStudioApps =
    appFilter === 'all'
      ? allStudioApps
      : allStudioApps.filter((item) => item.category === appFilter);

  const handleAddAppSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSavingApp) return;

    const trimmedName = newAppName.trim();
    const trimmedUrl = newAppUrl.trim();
    const trimmedDesc = newAppDescription.trim();

    if (trimmedName.length < 2) {
      setNewAppError(
        language === 'en'
          ? 'Please enter a website or app name (at least 2 characters).'
          : 'অনুগ্রহ করে ওয়েবসাইট বা অ্যাপের নাম লিখুন (কমপক্ষে ২ অক্ষর)।'
      );
      return;
    }

    try {
      const parsed = new URL(trimmedUrl);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error('Invalid scheme');
      }
    } catch {
      setNewAppError(
        language === 'en'
          ? 'Please enter a valid URL starting with http:// or https://'
          : 'অনুগ্রহ করে http:// বা https:// দিয়ে শুরু সঠিক লিংক দিন।'
      );
      return;
    }

    setNewAppError(null);
    setIsSavingApp(true);

    let savedItem: StudioAppEntry | null = null;

    try {
      const res = await fetch('/api/apps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          url: trimmedUrl,
          category: newAppCategory,
          description: trimmedDesc,
        }),
      });

      if (res.status === 400) {
        const errData = (await res.json().catch(() => ({}))) as { error?: string };
        setNewAppError(
          errData.error ||
            (language === 'en' ? 'Invalid entry. Please verify the link.' : 'তথ্য সঠিক নয়, আবার যাচাই করুন।')
        );
        setIsSavingApp(false);
        return;
      }

      if (res.ok) {
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          item?: StudioAppEntry;
        };
        if (data.ok && data.item) {
          savedItem = data.item;
        }
      }
    } catch {
      // Fallback to localStorage below
    }

    if (!savedItem) {
      savedItem = {
        id: `local-${Date.now()}`,
        name: trimmedName,
        url: trimmedUrl,
        category: newAppCategory,
        description: trimmedDesc,
      };
    }

    const updated = [...customApps, savedItem];
    setCustomApps(updated);
    try {
      window.localStorage.setItem(LOCAL_APPS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }

    setIsSavingApp(false);
    setNewAppName('');
    setNewAppUrl('');
    setNewAppDescription('');
    setShowAddAppForm(false);
  };

  const handleRemoveApp = async (id: string) => {
    try {
      await fetch(`/api/apps/${encodeURIComponent(id)}`, { method: 'DELETE' });
    } catch {
      // Proceed with local removal as well
    }

    const updated = customApps.filter((item) => item.id !== id);
    setCustomApps(updated);
    try {
      window.localStorage.setItem(LOCAL_APPS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  const handleCopyAppUrl = async (appItem: StudioAppEntry) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(appItem.url);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = appItem.url;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedAppId(appItem.id);
      window.setTimeout(() => {
        setCopiedAppId((current) => (current === appItem.id ? null : current));
      }, 2000);
    } catch {
      setCopiedAppId(null);
    }
  };

  const handleApplyForPendingRole = (pendingRole: (typeof STUDIO_COPY.aboutSection.pendingRoles)[number]) => {
    setSubmittedCv(null);
    setFormError(null);
    setSelectedRoleNote(pendingRole.title);
    const contactEl = document.getElementById('contact');
    if (contactEl) {
      contactEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      document.getElementById('contact-cv-dropzone')?.focus();
    }, 350);
  };

  const handleCvFileSelect = (file: File | null) => {
    setFormError(null);
    setFallbackGmailUrl(null);
    if (!file) {
      setCvFile(null);
      return;
    }
    if (!ALLOWED_CV_EXT_RE.test(file.name)) {
      setFormError(
        language === 'en'
          ? 'Please select a PDF, DOC, DOCX, PNG, or JPG CV file.'
          : 'অনুগ্রহ করে PDF, DOC, DOCX, PNG বা JPG ফরম্যাটের সিভি ফাইল দিন।'
      );
      return;
    }
    if (file.size === 0 || file.size > MAX_CV_BYTES) {
      setFormError(
        language === 'en'
          ? 'CV file must be under 8 MB.'
          : 'সিভি ফাইলের সাইজ সর্বোচ্চ ৮ মেগাবাইটের মধ্যে হতে হবে।'
      );
      return;
    }
    setCvFile(file);
  };

  const buildGmailComposeUrl = (fileName: string, roleNote: string | null) => {
    const subject = roleNote
      ? `Krelqon CV Submission (${roleNote}) — ${fileName}`
      : `Krelqon CV Submission — ${fileName}`;
    const body = [
      'Hello Krelqon Team,',
      '',
      `Please find my CV attached (${fileName}).`,
      roleNote ? `Role of interest: ${roleNote}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      'helloitshaldertechlabs@gmail.com'
    )}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleContactSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    setFallbackGmailUrl(null);

    if (!cvFile) {
      setFormError(
        language === 'en'
          ? 'Please upload your CV before submitting.'
          : 'সাবমিট করার আগে অনুগ্রহ করে আপনার সিভি আপলোড করুন।'
      );
      return;
    }

    if (!ALLOWED_CV_EXT_RE.test(cvFile.name) || cvFile.size > MAX_CV_BYTES) {
      setFormError(
        language === 'en'
          ? 'Please upload a valid CV file (PDF, DOC, DOCX, PNG, JPG under 8 MB).'
          : 'সঠিক ফরম্যাটের সিভি ফাইল দিন (PDF, DOC, DOCX, PNG বা JPG, সর্বোচ্চ ৮ MB)।'
      );
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    const fileSizeLabel = formatFileSize(cvFile.size);
    const gmailComposeUrl = buildGmailComposeUrl(cvFile.name, selectedRoleNote);

    let delivered = false;

    try {
      const fileBase64 = await readFileAsBase64(cvFile);
      const apiResponse = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: cvFile.name,
          mimeType: cvFile.type,
          fileBase64,
          roleTitle: selectedRoleNote || '',
        }),
      });

      if (apiResponse.status === 400) {
        const errData = (await apiResponse.json().catch(() => ({}))) as { error?: string };
        setFormError(
          errData.error ||
            (language === 'en'
              ? 'Please upload a valid CV file and try again.'
              : 'অনুগ্রহ করে সঠিক সিভি ফাইল দিয়ে আবার চেষ্টা করুন।')
        );
        setIsSubmitting(false);
        return;
      }

      if (apiResponse.ok) {
        const apiData = (await apiResponse.json().catch(() => ({}))) as { ok?: boolean };
        if (apiData.ok) {
          delivered = true;
        }
      }
    } catch {
      // Proceed to client multipart relay when backend SMTP is unavailable
    }

    if (!delivered) {
      try {
        const formData = new FormData();
        formData.append('attachment', cvFile, cvFile.name);
        formData.append(
          '_subject',
          selectedRoleNote
            ? `Krelqon CV Submission (${selectedRoleNote}) — ${cvFile.name}`
            : `Krelqon CV Submission — ${cvFile.name}`
        );
        formData.append('_template', 'table');
        formData.append('_captcha', 'false');
        formData.append(
          'message',
          `CV File: ${cvFile.name} (${fileSizeLabel})${
            selectedRoleNote ? ` | Role: ${selectedRoleNote}` : ''
          }`
        );

        const relayResponse = await fetch(
          'https://formsubmit.co/ajax/helloitshaldertechlabs@gmail.com',
          {
            method: 'POST',
            headers: {
              Accept: 'application/json',
            },
            body: formData,
          }
        );

        const relayData = (await relayResponse.json().catch(() => ({}))) as {
          success?: boolean | string;
        };

        if (relayResponse.ok && (relayData.success === true || relayData.success === 'true')) {
          delivered = true;
        }
      } catch {
        delivered = false;
      }
    }

    setIsSubmitting(false);

    if (delivered) {
      setSubmittedCv({
        fileName: cvFile.name,
        fileSizeLabel,
        roleNote: selectedRoleNote,
        gmailComposeUrl,
      });
      return;
    }

    setFallbackGmailUrl(gmailComposeUrl);
    setFormError(
      language === 'en'
        ? 'Automatic delivery could not connect right now. Click the Gmail button below to attach and send your CV directly to helloitshaldertechlabs@gmail.com.'
        : 'স্বয়ংক্রিয়ভাবে সিভি পাঠানো যায়নি। নিচের জিমেইল বাটনে ক্লিক করে সরাসরি helloitshaldertechlabs@gmail.com ঠিকানায় আপনার সিভি পাঠান।'
    );
  };

  const resetForm = () => {
    setCvFile(null);
    setSelectedRoleNote(null);
    setFormError(null);
    setFallbackGmailUrl(null);
    setSubmittedCv(null);
  };

  const handleCopyAddress = async () => {
    const fullText = STUDIO_COPY.currentAddress.full[language];
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(fullText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = fullText;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      setCopiedAddress(false);
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#02060E] text-[#F7F1FF]">
        <AmbientBackdrop />

        {/* Top Bar Contract: Strictly 3 zones separated by gap-8 */}
        <header className="sticky top-0 z-40 border-b border-[#9303C5]/25 bg-[#02060E]/82 backdrop-blur-2xl">
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#9303C5]/60 to-transparent"
            aria-hidden="true"
          />
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
            {/* Zone 1: Brand mark (original colors preserved) + Single-line brand wordmark */}
            <a
              href="#top"
              className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white hover:text-[#E59EFF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D46EFF]"
            >
              <BrandMark framed frameClassName="w-9 h-9 rounded-xl p-1.5" />
              <span>{STUDIO_COPY.brandName}</span>
            </a>

            {/* Zone 2: Clean single-line nav links */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium text-[#D4B8EE]"
            >
              <a
                href="#top"
                className="hover:text-white hover:underline underline-offset-8 decoration-[#D46EFF] transition-colors whitespace-nowrap shrink-0"
              >
                {STUDIO_COPY.nav.overview[language]}
              </a>
              <a
                href="#impact"
                className="hover:text-white hover:underline underline-offset-8 decoration-[#D46EFF] transition-colors whitespace-nowrap shrink-0"
              >
                {STUDIO_COPY.nav.impact[language]}
              </a>
              <a
                href="#apps"
                className="hover:text-white hover:underline underline-offset-8 decoration-[#D46EFF] transition-colors whitespace-nowrap shrink-0"
              >
                {STUDIO_COPY.nav.apps[language]}
              </a>
              <a
                href="#contact"
                className="hover:text-white hover:underline underline-offset-8 decoration-[#D46EFF] transition-colors whitespace-nowrap shrink-0"
              >
                {STUDIO_COPY.nav.contact[language]}
              </a>
              <a
                href="#about"
                className="hover:text-white hover:underline underline-offset-8 decoration-[#D46EFF] transition-colors whitespace-nowrap shrink-0"
              >
                {STUDIO_COPY.nav.about[language]}
              </a>
            </nav>

            {/* Zone 3: 1 primary action */}
            <div className="flex items-center shrink-0">
              <a
                href="#contact"
                className="relative inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-lg border border-[#D46EFF]/45 bg-gradient-to-b from-[#9303C5] to-[#5B027D] hover:from-[#A918DC] hover:to-[#700299] text-sm font-semibold text-white shadow-[0_10px_28px_-6px_rgba(147,3,197,0.55),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D46EFF]"
              >
                {STUDIO_COPY.nav.cta[language]}
              </a>
            </div>
          </div>
        </header>

        <main id="top" className="relative z-10">
          {/* Hero Section */}
          <section className="relative overflow-hidden">
            <div className="relative mx-auto max-w-[1200px] px-6 pt-8 pb-16 lg:pt-12 lg:pb-24">
              {/* Below-header toolbar: Origin line + Bilingual language segmented control */}
              <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-[#9303C5]/25 pb-5">
                <p className="text-xs sm:text-sm font-medium tracking-wide text-[#C9A6EA]">
                  {STUDIO_COPY.hero.origin[language]}
                </p>

                <div
                  role="group"
                  aria-label="Language selector"
                  className="inline-flex items-center gap-1 rounded-lg border border-[#9303C5]/40 bg-[#120322]/90 p-1 shadow-[0_4px_16px_-6px_rgba(147,3,197,0.35)] shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`relative min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      language === 'en'
                        ? 'text-white'
                        : 'text-[#C9A6EA] hover:text-white'
                    }`}
                  >
                    {language === 'en' && (
                      <motion.span
                        layoutId="lang-pill"
                        transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                        className="absolute inset-0 rounded-md bg-gradient-to-b from-[#9303C5] to-[#5B027D]"
                      />
                    )}
                    <span className="relative z-10">English</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('bn')}
                    className={`relative min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      language === 'bn'
                        ? 'text-white'
                        : 'text-[#C9A6EA] hover:text-white'
                    }`}
                  >
                    {language === 'bn' && (
                      <motion.span
                        layoutId="lang-pill"
                        transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                        className="absolute inset-0 rounded-md bg-gradient-to-b from-[#9303C5] to-[#5B027D]"
                      />
                    )}
                    <span className="relative z-10">বাংলা</span>
                  </button>
                </div>
              </div>

              {/* 2-Column Editorial Hero Split */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-7 flex flex-col justify-center space-y-6 pt-1"
                >
                  <h1
                    className="font-display font-bold tracking-[-0.028em] leading-[1.13] pb-1 bg-gradient-to-br from-white via-[#F1D8FF] to-[#D46EFF] bg-clip-text text-transparent [text-wrap:balance]"
                    style={{ fontSize: 'clamp(2.35rem, 4.1vw, 3.7rem)' }}
                  >
                    {STUDIO_COPY.hero.headline[language]}
                  </h1>

                  <p className="max-w-xl text-base sm:text-lg leading-relaxed text-[#D4B8EE]">
                    {STUDIO_COPY.hero.subheadline[language]}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a
                      href="#impact"
                      className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-lg border border-[#D46EFF]/50 bg-gradient-to-b from-[#9303C5] to-[#5B027D] hover:from-[#A918DC] hover:to-[#700299] text-sm font-semibold text-white shadow-[0_14px_34px_-10px_rgba(147,3,197,0.58),inset_0_1px_0_rgba(255,255,255,0.26)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D46EFF]"
                    >
                      <span>{STUDIO_COPY.hero.primaryCta[language]}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>

                    <a
                      href="#contact"
                      className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-lg border border-[#9303C5]/45 bg-[#120322]/85 hover:bg-[#1E0438] hover:border-[#D46EFF] text-sm font-semibold text-[#F5EAFF] shadow-[0_6px_20px_-10px_rgba(147,3,197,0.32)] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D46EFF]"
                    >
                      <span>{STUDIO_COPY.hero.secondaryCta[language]}</span>
                    </a>
                  </div>
                </motion.div>

                {/* Architectural Studio Showcase Visual */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-5 flex"
                >
                  <div className="group relative w-full h-full min-h-[280px] rounded-[20px] border border-[#9303C5]/45 bg-[linear-gradient(160deg,#1B0433_0%,#02060E_100%)] p-1.5 shadow-[0_28px_72px_-24px_rgba(147,3,197,0.48),inset_0_1px_0_rgba(255,255,255,0.16)]">
                    <div
                      className="pointer-events-none absolute inset-x-10 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#E59EFF]/70 to-transparent"
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-14 bottom-0 z-10 h-px bg-gradient-to-r from-transparent via-[#9303C5]/50 to-transparent"
                      aria-hidden="true"
                    />

                    <div className="relative w-full h-full aspect-[4/3] lg:aspect-auto rounded-[14px] border border-[#9303C5]/35 bg-[#02060E] overflow-hidden">
                      {!heroVisualError ? (
                        <img
                          src="/src/assets/images/hero_krelqon_studio_1797416808938.jpg"
                          alt={
                            language === 'en'
                              ? 'Krelqon interactive game development studio workspace'
                              : 'আধুনিক গেম ডেভেলপমেন্ট স্টুডিও ওয়ার্কস্পেস — Krelqon'
                          }
                          referrerPolicy="no-referrer"
                          onError={() => setHeroVisualError(true)}
                          className="h-full w-full object-cover object-center contrast-[1.03] saturate-[1.04] transition-transform duration-700 group-hover:scale-[1.025]"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center bg-[radial-gradient(circle_at_center,rgba(147,3,197,0.34),transparent_65%)]">
                          <BrandMark framed frameClassName="w-14 h-14 rounded-2xl p-2.5 mb-3" />
                          <p className="font-display text-lg font-bold tracking-wide text-white">
                            {STUDIO_COPY.brandName}
                          </p>
                          <p className="mt-1 text-xs text-[#D4B8EE]">
                            {STUDIO_COPY.tagline}
                          </p>
                        </div>
                      )}

                      <div
                        className="pointer-events-none absolute inset-0 rounded-[14px] ring-1 ring-inset ring-white/15"
                        aria-hidden="true"
                      />
                      <div
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#02060E]/92 via-[#02060E]/48 to-transparent"
                        aria-hidden="true"
                      />
                      <div className="pointer-events-none absolute inset-x-4 bottom-3.5 flex items-center justify-between gap-3">
                        <span className="font-display text-xs font-semibold tracking-wide text-white">
                          {STUDIO_COPY.brandName}
                        </span>
                        <span className="font-mono text-[11px] font-medium text-[#DC80FF] truncate">
                          {language === 'en'
                            ? 'Bogura Studio · Interactive Worlds'
                            : 'বগুড়া স্টুডিও · গ্লোবাল গেমস'}
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Full-width 4-Column Studio Snapshot Row below the hero split */}
              <div className="relative mt-14 overflow-hidden rounded-2xl border border-[#9303C5]/35 bg-[radial-gradient(ellipse_at_top,rgba(147,3,197,0.2),transparent_62%),linear-gradient(180deg,rgba(21,3,40,0.92)_0%,rgba(2,6,14,0.96)_100%)] backdrop-blur-xl shadow-[0_22px_56px_-24px_rgba(147,3,197,0.42),inset_0_1px_0_rgba(255,255,255,0.12)]">
                <div
                  className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#D46EFF]/65 via-[#9303C5]/55 to-transparent"
                  aria-hidden="true"
                />
                <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#9303C5]/25">
                  {STUDIO_COPY.hero.snapshot.map((stat, idx) => (
                    <div
                      key={idx}
                      className="py-6 px-5 lg:px-7 transition-colors duration-200 hover:bg-[#9303C5]/[0.12]"
                    >
                      <div className="font-display text-xl sm:text-2xl font-semibold tracking-tight bg-gradient-to-r from-white via-[#F1D8FF] to-[#D46EFF] bg-clip-text text-transparent tabular-nums">
                        {stat.value}
                      </div>
                      <div className="mt-1.5 text-xs sm:text-sm text-[#C9A6EA]">
                        {stat.label[language]}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Global Impact & Commitment to Bangladesh */}
          <section id="impact" className="relative border-t border-[#9303C5]/25 bg-[#090315]/75 backdrop-blur-sm">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#9303C5]/60 to-transparent"
              aria-hidden="true"
            />

            <div className="mx-auto max-w-[1200px] px-6 py-20 lg:py-28 space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7 space-y-4">
                  <p className="text-xs font-semibold tracking-wide text-[#DC80FF]">
                    {STUDIO_COPY.impactSection.kicker[language]}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                    {STUDIO_COPY.impactSection.heading[language]}
                  </h2>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-sm sm:text-base leading-relaxed text-[#D4B8EE]">
                    {STUDIO_COPY.impactSection.intro[language]}
                  </p>
                </div>
              </div>

              {/* Asymmetric Architectural Bento Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* Marquee Pillar 01 — Electric Royal Violet Anchor */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                  className="group relative lg:col-span-6 flex flex-col justify-between overflow-hidden rounded-2xl border border-[#D46EFF]/50 bg-[radial-gradient(ellipse_at_top_left,rgba(212,110,255,0.24),transparent_50%),linear-gradient(155deg,#9303C5_0%,#420364_52%,#02060E_100%)] p-7 sm:p-9 shadow-[0_26px_64px_-24px_rgba(147,3,197,0.52),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E59EFF]/80"
                >
                  <div
                    className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/70 group-hover:via-white to-transparent transition-colors"
                    aria-hidden="true"
                  />
                  <div className="space-y-5">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-[#F1D8FF] tabular-nums">
                        {IMPACT_PILLARS[0].number}.
                      </span>
                      <span
                        className="h-px flex-1 bg-gradient-to-r from-white/45 to-transparent"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-display text-2xl sm:text-[26px] font-bold tracking-tight leading-snug text-white">
                      {IMPACT_PILLARS[0].title[language]}
                    </h3>
                    <p className="text-sm sm:text-base leading-relaxed text-[#F5EAFF]/90">
                      {IMPACT_PILLARS[0].description[language]}
                    </p>
                  </div>

                  <div className="mt-8 pt-4 border-t border-white/15 flex items-center justify-between gap-4 text-xs text-[#E5C4FF]">
                    <span>
                      {language === 'en'
                        ? 'International Storefronts & Digital Exports'
                        : 'আন্তর্জাতিক স্টোরফ্রন্ট ও ডিজিটাল রপ্তানি'}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-[#F5EAFF]">
                      PC · Console · Mobile
                    </span>
                  </div>
                </motion.div>

                {/* Pillars 02 & 03 stacked cleanly on deep obsidian-to-violet gradient cards */}
                <div className="lg:col-span-6 flex flex-col gap-6">
                  {IMPACT_PILLARS.slice(1).map((pillar, index) => (
                    <motion.div
                      key={pillar.number}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.25 }}
                      transition={{
                        duration: 0.4,
                        delay: (index + 1) * 0.06,
                        ease: EASE_OUT_EXPO,
                      }}
                      className="group relative flex-1 overflow-hidden rounded-2xl border border-[#9303C5]/40 bg-[linear-gradient(155deg,#02060E_0%,#250444_56%,#6E0397_100%)] p-7 sm:p-8 space-y-3.5 shadow-[0_18px_42px_-22px_rgba(147,3,197,0.38),inset_0_1px_0_rgba(255,255,255,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D46EFF]/80"
                    >
                      <div
                        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#D46EFF]/55 group-hover:via-white/80 to-transparent transition-colors"
                        aria-hidden="true"
                      />
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-semibold text-[#E59EFF] tabular-nums">
                          {pillar.number}.
                        </span>
                        <span
                          className="h-px flex-1 bg-gradient-to-r from-[#D46EFF]/45 to-transparent"
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="font-display text-xl font-bold tracking-tight text-white">
                        {pillar.title[language]}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#E4CEF8]">
                        {pillar.description[language]}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Websites & Apps Hub Section */}
          <section id="apps" className="relative border-t border-[#9303C5]/25 bg-[#02060E]/80">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#9303C5]/60 to-transparent"
              aria-hidden="true"
            />

            <div className="mx-auto max-w-[1200px] px-6 py-20 lg:py-26 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7 space-y-4">
                  <p className="text-xs font-semibold tracking-wide text-[#DC80FF]">
                    {APPS_COPY.kicker[language]}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                    {APPS_COPY.heading[language]}
                  </h2>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-sm sm:text-base leading-relaxed text-[#D4B8EE]">
                    {APPS_COPY.intro[language]}
                  </p>
                </div>
              </div>

              {/* Filter & Add Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#9303C5]/25 pb-5">
                <div
                  role="group"
                  aria-label={APPS_COPY.heading[language]}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#9303C5]/40 bg-[#120322]/90 p-1"
                >
                  {(['all', 'website', 'app'] as const).map((filterKey) => {
                    const isActive = appFilter === filterKey;
                    return (
                      <button
                        key={filterKey}
                        type="button"
                        onClick={() => setAppFilter(filterKey)}
                        className={`min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-b from-[#9303C5] to-[#5B027D] text-white'
                            : 'text-[#C9A6EA] hover:text-white'
                        }`}
                      >
                        {APPS_COPY.filters[filterKey][language]}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowAddAppForm((prev) => !prev);
                    setNewAppError(null);
                  }}
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-[#D46EFF]/45 bg-[#120322]/90 hover:bg-[#9303C5] hover:border-[#D46EFF] text-xs font-semibold text-[#F1D8FF] hover:text-white transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D46EFF]"
                >
                  {showAddAppForm ? (
                    <>
                      <X className="w-3.5 h-3.5" />
                      <span>{APPS_COPY.closeAddBtn[language]}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>{APPS_COPY.addBtn[language]}</span>
                    </>
                  )}
                </button>
              </div>

              {/* Collapsible Add Website / App Form */}
              {showAddAppForm && (
                <form
                  onSubmit={handleAddAppSubmit}
                  noValidate
                  className="relative overflow-hidden rounded-2xl border border-[#9303C5]/45 bg-[radial-gradient(ellipse_at_top,rgba(147,3,197,0.22),transparent_55%),linear-gradient(180deg,#150328_0%,#02060E_100%)] p-6 sm:p-7 space-y-5 shadow-[0_24px_60px_-24px_rgba(147,3,197,0.42),inset_0_1px_0_rgba(255,255,255,0.14)]"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-lg font-bold text-white">
                      {APPS_COPY.formTitle[language]}
                    </h3>
                  </div>

                  {newAppError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2.5 rounded-lg border border-rose-500/40 bg-rose-950/50 p-3 text-xs sm:text-sm text-rose-200"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{newAppError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4 space-y-1.5">
                      <label htmlFor="hub-app-name" className="block text-xs font-medium text-[#E0B8FF]">
                        {APPS_COPY.nameLabel[language]}
                      </label>
                      <input
                        id="hub-app-name"
                        type="text"
                        value={newAppName}
                        onChange={(e) => setNewAppName(e.target.value)}
                        placeholder={APPS_COPY.namePlaceholder[language]}
                        className="w-full min-h-[44px] rounded-lg border border-[#9303C5]/35 bg-[#02060E]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-[#8E69B5] focus:border-[#D46EFF] focus:ring-2 focus:ring-[#9303C5]/30 focus:outline-none transition-all"
                        required
                      />
                    </div>

                    <div className="md:col-span-5 space-y-1.5">
                      <label htmlFor="hub-app-url" className="block text-xs font-medium text-[#E0B8FF]">
                        {APPS_COPY.urlLabel[language]}
                      </label>
                      <input
                        id="hub-app-url"
                        type="url"
                        value={newAppUrl}
                        onChange={(e) => setNewAppUrl(e.target.value)}
                        placeholder={APPS_COPY.urlPlaceholder[language]}
                        className="w-full min-h-[44px] rounded-lg border border-[#9303C5]/35 bg-[#02060E]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-[#8E69B5] focus:border-[#D46EFF] focus:ring-2 focus:ring-[#9303C5]/30 focus:outline-none transition-all"
                        required
                      />
                    </div>

                    <div className="md:col-span-3 space-y-1.5">
                      <span className="block text-xs font-medium text-[#E0B8FF]">
                        {APPS_COPY.categoryLabel[language]}
                      </span>
                      <div className="grid grid-cols-2 gap-2">
                        {(['website', 'app'] as const).map((cat) => {
                          const selected = newAppCategory === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() => setNewAppCategory(cat)}
                              className={`min-h-[44px] px-3 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
                                selected
                                  ? 'border-[#D46EFF] bg-[#9303C5]/28 text-white'
                                  : 'border-[#9303C5]/35 bg-[#02060E]/85 text-[#C9A6EA] hover:text-white'
                              }`}
                            >
                              {cat === 'website'
                                ? APPS_COPY.filters.website[language]
                                : APPS_COPY.filters.app[language]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row md:items-end gap-4">
                    <div className="flex-1 space-y-1.5">
                      <label htmlFor="hub-app-desc" className="block text-xs font-medium text-[#E0B8FF]">
                        {APPS_COPY.descLabel[language]}
                      </label>
                      <input
                        id="hub-app-desc"
                        type="text"
                        value={newAppDescription}
                        onChange={(e) => setNewAppDescription(e.target.value)}
                        placeholder={APPS_COPY.descPlaceholder[language]}
                        className="w-full min-h-[44px] rounded-lg border border-[#9303C5]/35 bg-[#02060E]/90 px-3.5 py-2.5 text-sm text-white placeholder:text-[#8E69B5] focus:border-[#D46EFF] focus:ring-2 focus:ring-[#9303C5]/30 focus:outline-none transition-all"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSavingApp}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg border border-[#D46EFF]/45 bg-gradient-to-b from-[#9303C5] to-[#5B027D] hover:from-[#A918DC] hover:to-[#700299] disabled:opacity-65 text-xs sm:text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(147,3,197,0.58)] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {isSavingApp ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{APPS_COPY.savingBtn[language]}</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          <span>{APPS_COPY.saveBtn[language]}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Websites & Apps Grid */}
              {filteredStudioApps.length === 0 ? (
                <div className="rounded-2xl border border-[#9303C5]/35 bg-[#0C031A]/85 p-10 text-center text-sm text-[#C9A6EA]">
                  {APPS_COPY.emptyFiltered[language]}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredStudioApps.map((appItem, idx) => {
                    const isCopied = copiedAppId === appItem.id;
                    return (
                      <motion.div
                        key={appItem.id}
                        initial={{ opacity: 0, y: 12 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.35,
                          delay: Math.min(idx * 0.05, 0.25),
                          ease: EASE_OUT_EXPO,
                        }}
                        className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#D46EFF]/40 bg-[linear-gradient(155deg,#5C027E_0%,#240443_54%,#02060E_100%)] p-6 sm:p-7 shadow-[0_24px_56px_-22px_rgba(147,3,197,0.48),inset_0_1px_0_rgba(255,255,255,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#E59EFF]/75"
                      >
                        <div
                          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#F1D8FF]/70 group-hover:via-white to-transparent transition-colors"
                          aria-hidden="true"
                        />

                        <div className="space-y-4">
                          {/* Clean Unboxed Header Line */}
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs font-semibold text-[#F1D8FF] tabular-nums">
                              {String(idx + 1).padStart(2, '0')}.
                            </span>
                            <span className="text-xs font-medium text-[#E5C4FF] truncate">
                              {APPS_COPY.categoryLabels[appItem.category][language]}
                            </span>
                            <span
                              className="h-px flex-1 bg-gradient-to-r from-white/45 to-transparent"
                              aria-hidden="true"
                            />
                            {appItem.category === 'website' ? (
                              <Globe className="w-4 h-4 text-[#F1D8FF] shrink-0" />
                            ) : (
                              <AppWindow className="w-4 h-4 text-[#F1D8FF] shrink-0" />
                            )}
                          </div>

                          <div>
                            <h3 className="font-display text-xl font-bold tracking-tight text-white [text-wrap:balance]">
                              {appItem.name}
                            </h3>
                            <p className="mt-1 font-mono text-xs text-[#E5C4FF] truncate">
                              {extractHostname(appItem.url)}
                            </p>
                          </div>

                          <p className="text-sm leading-relaxed text-[#F5EAFF]/90">
                            {appItem.description ||
                              (language === 'en'
                                ? 'Official Krelqon web platform ready to open and use.'
                                : 'Krelqon-এর অফিসিয়াল ওয়েব প্ল্যাটফর্ম—ওপেন করে সরাসরি ব্যবহার করুন।')}
                          </p>
                        </div>

                        {/* Action Bar */}
                        <div className="mt-6 pt-4 border-t border-white/15 flex flex-wrap items-center gap-2">
                          <a
                            href={appItem.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 min-h-[42px] flex-1 px-4 py-2 rounded-lg border border-white/50 bg-gradient-to-b from-white to-[#F3E2FF] hover:from-white hover:to-white text-xs font-bold text-[#4B026E] shadow-[0_10px_24px_-8px_rgba(2,6,14,0.6)] transition-all whitespace-nowrap"
                          >
                            <span>{APPS_COPY.openBtn[language]}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleCopyAppUrl(appItem)}
                            aria-label={APPS_COPY.copyBtn[language]}
                            title={isCopied ? APPS_COPY.copiedBtn[language] : APPS_COPY.copyBtn[language]}
                            className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] px-2.5 rounded-lg border border-[#D46EFF]/35 bg-black/25 hover:bg-[#9303C5]/35 text-[#F1D8FF] hover:text-white transition-colors cursor-pointer"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 text-emerald-300" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {!appItem.builtIn && (
                            <button
                              type="button"
                              onClick={() => handleRemoveApp(appItem.id)}
                              aria-label={APPS_COPY.removeBtn[language]}
                              title={APPS_COPY.removeBtn[language]}
                              className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] px-2.5 rounded-lg border border-[#D46EFF]/35 bg-black/25 hover:bg-rose-950/60 hover:border-rose-400/50 text-[#E5C4FF] hover:text-white transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Contact for Job & Partnership Section */}
          <section id="contact" className="relative border-t border-[#9303C5]/25 bg-transparent">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#9303C5]/60 to-transparent"
              aria-hidden="true"
            />

            <div className="mx-auto max-w-[1200px] px-6 py-16 lg:py-24">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-4 lg:gap-0 items-center">
                {/* Left: Partner & Job CTA Copy + Studio Contact Details */}
                <div className="md:col-span-12 lg:col-span-4 space-y-6 lg:pr-4">
                  <div className="space-y-3">
                    <p className="text-xs font-semibold tracking-wide text-[#DC80FF]">
                      {STUDIO_COPY.ctaSection.kicker[language]}
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                      {STUDIO_COPY.ctaSection.headline[language]}
                    </h2>
                    <p className="text-sm leading-relaxed text-[#D4B8EE]">
                      {STUDIO_COPY.ctaSection.description[language]}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#9303C5]/25 space-y-2.5 text-sm text-[#D8BEEF]">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#9303C5]/45 bg-[#9303C5]/20 text-[#E59EFF]">
                        <MapPin className="w-4 h-4" />
                      </span>
                      <span>
                        {language === 'en'
                          ? 'Bogura, Bangladesh — Serving Players Worldwide'
                          : 'বগুড়া, বাংলাদেশ — বিশ্বব্যাপী গেমারদের জন্য'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#9303C5]/45 bg-[#9303C5]/20 text-[#E59EFF]">
                        <Globe className="w-4 h-4" />
                      </span>
                      <span>
                        {language === 'en'
                          ? 'Export-Focused Interactive Entertainment Studio'
                          : 'আন্তর্জাতিক রপ্তানিমুখী গেম ডেভেলপমেন্ট স্টুডিও'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#9303C5]/45 bg-[#9303C5]/20 text-[#E59EFF]">
                        <Mail className="w-4 h-4" />
                      </span>
                      <a
                        href="mailto:helloitshaldertechlabs@gmail.com"
                        className="text-white hover:text-[#E59EFF] transition-colors font-medium break-all"
                      >
                        helloitshaldertechlabs@gmail.com
                      </a>
                    </div>
                  </div>
                </div>

                {/* Center: Pointing Portrait directly aimed at the compact CV box */}
                <div className="md:col-span-6 lg:col-span-4 flex justify-center lg:justify-end relative z-10 lg:-mr-6">
                  <div className="relative w-full max-w-[380px]">
                    {/* First-person speech callout box positioned above the founder */}
                    <button
                      type="button"
                      onClick={() => document.getElementById('contact-cv-input')?.click()}
                      className="group relative z-20 mb-3 sm:mb-0 sm:absolute sm:top-3 sm:right-4 sm:left-2 text-left rounded-2xl border border-[#D46EFF]/60 bg-[#140326]/95 px-4 py-2.5 shadow-[0_18px_48px_-14px_rgba(147,3,197,0.55),inset_0_1px_0_rgba(255,255,255,0.16)] backdrop-blur-md transition-all duration-150 hover:border-[#E59EFF] hover:bg-[#1E0438] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D46EFF]"
                    >
                      <span className="block font-display text-sm font-bold text-white">
                        {language === 'en'
                          ? '“Share your information right here!”'
                          : '“আপনার তথ্য এখানে দিন!”'}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-[#E59EFF] group-hover:text-white transition-colors">
                        <span>
                          {language === 'en'
                            ? 'Apply for a job or start a partnership'
                            : 'চাকরি বা অংশীদারিত্বের জন্য পাশের ফর্মটি পূরণ করুন'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </span>
                      {/* Downward speech pointer */}
                      <svg
                        viewBox="0 0 32 18"
                        fill="none"
                        aria-hidden="true"
                        className="hidden sm:block absolute -bottom-[17px] left-12 w-8 h-[18px]"
                      >
                        <path d="M1 0L16 16L31 0" fill="#140326" />
                        <path
                          d="M1 0L16 16L31 0"
                          stroke="#D46EFF"
                          strokeOpacity="0.6"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>

                    {!portraitError ? (
                      <div className="relative aspect-[4/5] w-full bg-transparent">
                        <img
                          src="/assets/images/founder_pointing_cutout.png"
                          alt={
                            language === 'en'
                              ? 'Krelqon founder pointing directly toward the Job and Partnership CV box'
                              : 'চাকরি ও অংশীদারিত্বের CV বক্সের দিকে নির্দেশ করছেন Krelqon-এর প্রতিষ্ঠাতা'
                          }
                          referrerPolicy="no-referrer"
                          onError={() => setPortraitError(true)}
                          className="h-full w-full object-contain object-bottom drop-shadow-[0_18px_36px_rgba(2,6,14,0.65)]"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[4/5] w-full flex-col items-center justify-center rounded-2xl border border-[#9303C5]/40 bg-[#0C031A]/90 p-6 text-center">
                        <BrandMark framed frameClassName="w-12 h-12 rounded-xl p-2 mb-3" />
                        <p className="font-display text-base font-semibold text-white">
                          Krelqon
                        </p>
                        <p className="mt-1 text-xs text-[#C9A6EA]">
                          {language === 'en' ? 'Bogura, Bangladesh' : 'বগুড়া, বাংলাদেশ'}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Right: Compact Upload Your CV & Submit Box positioned right next to the pointing hand */}
                <div className="md:col-span-6 lg:col-span-4 flex justify-center lg:justify-start relative z-20 lg:mt-6">
                  <div className="relative w-full max-w-[336px] overflow-hidden rounded-2xl border border-[#D46EFF]/50 bg-[radial-gradient(ellipse_at_top,rgba(147,3,197,0.24),transparent_58%),linear-gradient(180deg,#150328_0%,#02060E_100%)] p-5 shadow-[0_24px_60px_-20px_rgba(147,3,197,0.52),inset_0_1px_0_rgba(255,255,255,0.16)]">
                    <div
                      className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#E59EFF]/70 via-[#9303C5]/60 to-transparent"
                      aria-hidden="true"
                    />

                    {submittedCv ? (
                      <div className="py-3 space-y-4">
                        <div className="inline-flex items-center gap-2 text-emerald-300">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span className="text-xs font-semibold">
                            {STUDIO_COPY.contactForm.successTitle[language]}
                          </span>
                        </div>
                        <h3 className="font-display text-lg font-bold text-white break-words">
                          {submittedCv.fileName}
                        </h3>
                        <p className="text-xs leading-relaxed text-[#D8BEEF]">
                          {STUDIO_COPY.contactForm.successBody[language]}
                        </p>
                        <div className="pt-3 border-t border-[#9303C5]/30 text-[11px] text-[#C9A6EA] space-y-1">
                          <div>
                            {language === 'en' ? 'File Size:' : 'ফাইল সাইজ:'}{' '}
                            <span className="font-medium text-white">{submittedCv.fileSizeLabel}</span>
                          </div>
                          {submittedCv.roleNote && (
                            <div>
                              {STUDIO_COPY.contactForm.selectedRolePrefix[language]}{' '}
                              <span className="font-medium text-white">{submittedCv.roleNote}</span>
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-2 pt-1">
                          <button
                            type="button"
                            onClick={resetForm}
                            className="w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-[#9303C5]/45 text-xs font-medium text-[#E59EFF] hover:bg-[#9303C5]/20 transition-colors cursor-pointer"
                          >
                            {STUDIO_COPY.contactForm.sendAnother[language]}
                          </button>
                          <a
                            href={submittedCv.gmailComposeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 w-full min-h-[38px] px-3 py-1.5 rounded-lg border border-[#D46EFF]/45 bg-[#9303C5]/25 text-xs font-medium text-white hover:bg-[#9303C5] transition-colors"
                          >
                            <Mail className="w-3.5 h-3.5 shrink-0" />
                            <span>{STUDIO_COPY.contactForm.openGmailLabel[language]}</span>
                          </a>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleContactSubmit} noValidate className="space-y-4">
                        <div className="space-y-2">
                          <h3 className="font-display text-base sm:text-lg font-bold text-white leading-snug">
                            {STUDIO_COPY.contactForm.title[language]}
                          </h3>
                          {selectedRoleNote && (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[#D46EFF]/45 bg-[#9303C5]/25 px-2.5 py-1 text-[11px] font-medium text-[#F5EAFF]">
                              <span className="truncate max-w-[230px]">
                                {STUDIO_COPY.contactForm.selectedRolePrefix[language]} {selectedRoleNote}
                              </span>
                              <button
                                type="button"
                                onClick={() => setSelectedRoleNote(null)}
                                aria-label="Clear selected role"
                                className="text-[#E59EFF] hover:text-white cursor-pointer shrink-0"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          )}
                        </div>

                        {formError && (
                          <div
                            role="alert"
                            className="flex items-start gap-2 rounded-lg border border-rose-500/40 bg-rose-950/50 p-3 text-xs text-rose-200"
                          >
                            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                            <div className="space-y-2">
                              <p>{formError}</p>
                              {fallbackGmailUrl && (
                                <a
                                  href={fallbackGmailUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 rounded-lg bg-[#9303C5] hover:bg-[#A918DC] text-[11px] font-semibold text-white transition-colors"
                                >
                                  <Mail className="w-3 h-3 shrink-0" />
                                  <span>{STUDIO_COPY.contactForm.openGmailLabel[language]}</span>
                                </a>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Compact Upload Your CV Dropzone */}
                        <div>
                          <input
                            id="contact-cv-input"
                            type="file"
                            accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                            onChange={(e) => {
                              const nextFile = e.target.files?.[0] || null;
                              handleCvFileSelect(nextFile);
                              e.target.value = '';
                            }}
                            className="sr-only"
                          />

                          {!cvFile ? (
                            <button
                              id="contact-cv-dropzone"
                              type="button"
                              onClick={() => document.getElementById('contact-cv-input')?.click()}
                              onDragOver={(e) => {
                                e.preventDefault();
                                setIsDraggingCv(true);
                              }}
                              onDragLeave={() => setIsDraggingCv(false)}
                              onDrop={(e) => {
                                e.preventDefault();
                                setIsDraggingCv(false);
                                const dropped = e.dataTransfer.files?.[0] || null;
                                handleCvFileSelect(dropped);
                              }}
                              className={`group w-full rounded-xl border-2 border-dashed p-5 text-center transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D46EFF] ${
                                isDraggingCv
                                  ? 'border-[#E59EFF] bg-[#9303C5]/30 shadow-[0_0_28px_-8px_rgba(147,3,197,0.65)]'
                                  : 'border-[#9303C5]/55 bg-[#02060E]/85 hover:border-[#D46EFF] hover:bg-[#19032F]/75'
                              }`}
                            >
                              <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#D46EFF]/45 bg-gradient-to-b from-[#9303C5]/45 to-[#48036B]/55 text-[#F5EAFF] shadow-[0_10px_24px_-8px_rgba(147,3,197,0.65)] transition-transform duration-200 group-hover:scale-105">
                                <Upload className="w-5 h-5" />
                              </div>
                              <p className="mt-3 font-display text-sm sm:text-base font-bold text-white">
                                {STUDIO_COPY.contactForm.uploadLabel[language]}
                              </p>
                              <p className="mt-1 text-xs text-[#D4B8EE]">
                                {STUDIO_COPY.contactForm.uploadHint[language]}
                              </p>
                              <p className="mt-1.5 font-mono text-[10px] text-[#B88CE3]">
                                {STUDIO_COPY.contactForm.allowedFormats[language]}
                              </p>
                            </button>
                          ) : (
                            <div
                              id="contact-cv-dropzone"
                              tabIndex={0}
                              className="flex items-center justify-between gap-2.5 rounded-xl border border-[#D46EFF]/60 bg-[#9303C5]/20 p-3.5 shadow-[0_12px_28px_-12px_rgba(147,3,197,0.55)]"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D46EFF]/50 bg-[#02060E] text-[#E59EFF]">
                                  <FileText className="w-4 h-4" />
                                </div>
                                <div className="min-w-0">
                                  <p className="font-display text-xs sm:text-sm font-bold text-white truncate">
                                    {cvFile.name}
                                  </p>
                                  <p className="font-mono text-[11px] text-[#E5C4FF]">
                                    {formatFileSize(cvFile.size)}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => document.getElementById('contact-cv-input')?.click()}
                                  className="min-h-[32px] px-2.5 py-1 rounded-lg border border-[#D46EFF]/40 bg-[#02060E]/80 hover:bg-[#9303C5]/35 text-[11px] font-semibold text-[#F5EAFF] transition-colors cursor-pointer"
                                >
                                  {language === 'en' ? 'Change' : 'পরিবর্তন'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleCvFileSelect(null)}
                                  aria-label="Remove selected CV"
                                  className="inline-flex h-[32px] w-[32px] items-center justify-center rounded-lg border border-[#D46EFF]/40 bg-[#02060E]/80 hover:bg-rose-950/60 hover:border-rose-400/50 text-[#E5C4FF] hover:text-white transition-colors cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="space-y-2 pt-0.5">
                          <button
                            type="submit"
                            disabled={isSubmitting}
                            className="inline-flex w-full items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-xl border border-[#D46EFF]/50 bg-gradient-to-b from-[#9303C5] to-[#5B027D] hover:from-[#A918DC] hover:to-[#700299] disabled:opacity-65 disabled:cursor-not-allowed text-sm font-semibold text-white shadow-[0_12px_28px_-8px_rgba(147,3,197,0.62)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D46EFF]"
                          >
                            {isSubmitting ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>{STUDIO_COPY.contactForm.submittingBtn[language]}</span>
                              </>
                            ) : (
                              <>
                                <span>{STUDIO_COPY.contactForm.submitBtn[language]}</span>
                                <ArrowRight className="w-4 h-4" />
                              </>
                            )}
                          </button>

                          <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#C9A6EA] text-center">
                            <Mail className="w-3 h-3 text-[#DC80FF] shrink-0" />
                            <span className="truncate">{STUDIO_COPY.contactForm.directTargetNote[language]}</span>
                          </p>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* About Us — Leadership & Direct Contact Section */}
          <section id="about" className="relative border-t border-[#9303C5]/25 bg-[#04020C]/75 backdrop-blur-sm">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#9303C5]/60 to-transparent"
              aria-hidden="true"
            />

            <div className="mx-auto max-w-[1200px] px-6 py-16 lg:py-22 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7 space-y-3">
                  <p className="text-xs font-semibold tracking-wide text-[#DC80FF]">
                    {STUDIO_COPY.aboutSection.kicker[language]}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                    {STUDIO_COPY.aboutSection.heading[language]}
                  </h2>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-sm sm:text-base leading-relaxed text-[#D4B8EE]">
                    {STUDIO_COPY.aboutSection.intro[language]}
                  </p>
                </div>
              </div>

              <div className="max-w-[740px]">
                {STUDIO_COPY.aboutSection.members.map((member, index) => (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.08,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="group relative overflow-hidden rounded-2xl border border-[#D46EFF]/50 bg-[linear-gradient(145deg,#9303C5_0%,#48036B_48%,#02060E_100%)] p-3.5 sm:p-4 shadow-[0_28px_68px_-22px_rgba(147,3,197,0.52),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#E59EFF]/80 hover:shadow-[0_32px_78px_-22px_rgba(147,3,197,0.65),inset_0_1px_0_rgba(255,255,255,0.3)]"
                  >
                    <div
                      className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/70 group-hover:via-white to-transparent transition-colors duration-300"
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-14 bottom-0 h-px bg-gradient-to-r from-transparent via-[#D46EFF]/60 to-transparent"
                      aria-hidden="true"
                    />

                    <div className="flex flex-col sm:flex-row items-center sm:items-stretch gap-4 sm:gap-5">
                      {/* Left: Full Uncropped 16:9 Portrait Frame (B&W by default, real color on hover or click) */}
                      {member.photo && !aboutPhotoErrors[member.id] ? (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedCeoPhotos((prev) => ({
                              ...prev,
                              [member.id]: !prev[member.id],
                            }))
                          }
                          aria-pressed={!!revealedCeoPhotos[member.id]}
                          aria-label={`${member.name[language]} — toggle full color portrait`}
                          className="group/photo relative aspect-video w-full sm:w-[310px] xl:w-[336px] self-center shrink-0 overflow-hidden rounded-xl border border-[#D46EFF]/35 bg-[#02060E] shadow-[0_18px_42px_-16px_rgba(2,6,14,0.75),inset_0_1px_0_rgba(255,255,255,0.14)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D46EFF]"
                        >
                          <div
                            className="pointer-events-none absolute inset-x-6 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
                            aria-hidden="true"
                          />
                          <img
                            src={member.photo}
                            alt={member.name[language]}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setAboutPhotoErrors((prev) => ({ ...prev, [member.id]: true }))
                            }
                            className={`h-full w-full object-contain transition-[filter,transform] duration-500 ease-out group-hover/photo:scale-[1.02] group-hover/photo:grayscale-0 group-hover/photo:contrast-100 ${
                              revealedCeoPhotos[member.id]
                                ? 'grayscale-0 contrast-100'
                                : 'grayscale contrast-[1.06]'
                            }`}
                          />
                          <div
                            className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10"
                            aria-hidden="true"
                          />
                        </button>
                      ) : (
                        <div className="flex aspect-video w-full sm:w-[310px] xl:w-[336px] self-center shrink-0 items-center justify-center rounded-xl border border-[#D46EFF]/35 bg-[#02060E] text-[#F1D8FF]">
                          <User className="w-8 h-8" />
                        </div>
                      )}

                      {/* Right: Compact Executive Information */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <BrandMark framed frameClassName="w-6 h-6 rounded-md p-1" />
                            <p className="font-display text-[11px] font-semibold tracking-wide text-[#F5EAFF] truncate">
                              {member.role[language]}
                            </p>
                            <span
                              className="h-px flex-1 bg-gradient-to-r from-white/45 to-transparent"
                              aria-hidden="true"
                            />
                            <span className="font-mono text-[10px] font-semibold text-[#E5C4FF] tabular-nums shrink-0">
                              0{index + 1}
                            </span>
                          </div>
                          <h3 className="font-display text-xl sm:text-[22px] font-bold tracking-tight leading-[1.2] text-white truncate">
                            {member.name[language]}
                          </h3>
                        </div>

                        <dl className="mt-2.5 border-t border-white/15 text-xs">
                          <div className="grid grid-cols-12 divide-x divide-white/15 py-2 border-b border-white/15">
                            <div className="col-span-8 pr-2.5 min-w-0">
                              <dt className="text-[11px] font-medium text-[#E5C4FF]">
                                {STUDIO_COPY.aboutSection.labels.role[language]}
                              </dt>
                              <dd className="mt-0.5 font-display text-xs font-semibold text-white truncate">
                                {member.role[language]}
                              </dd>
                            </div>

                            <div className="col-span-4 pl-2.5">
                              <dt className="text-[11px] font-medium text-[#E5C4FF]">
                                {STUDIO_COPY.aboutSection.labels.age[language]}
                              </dt>
                              <dd className="mt-0.5 font-display text-xs font-semibold text-[#F5EAFF] tabular-nums">
                                {member.age[language]}
                              </dd>
                            </div>
                          </div>

                          <div className="mt-2 space-y-1.5">
                            <a
                              href={`tel:${member.mobile.replace(/[^+\d]/g, '')}`}
                              className="group/link flex items-center justify-between gap-2 py-2 px-2.5 -mx-1 rounded-xl bg-black/25 hover:bg-[#9303C5]/35 transition-all duration-200"
                            >
                              <dt className="inline-flex items-center gap-2 text-[#F5EAFF] shrink-0">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#D46EFF]/45 bg-[#9303C5]/35 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                                  <Phone className="w-3 h-3" />
                                </span>
                                <span className="text-[11px] font-medium text-[#F5EAFF] whitespace-nowrap">
                                  {STUDIO_COPY.aboutSection.labels.mobile[language]}
                                </span>
                              </dt>
                              <dd className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-white tabular-nums whitespace-nowrap">
                                <span>{member.mobile}</span>
                                <ArrowUpRight className="w-3 h-3 text-[#E5C4FF] group-hover/link:text-white group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-all shrink-0" />
                              </dd>
                            </a>

                            <a
                              href={`mailto:${member.gmail}`}
                              className="group/link flex items-center justify-between gap-2 py-2 px-2.5 -mx-1 rounded-xl bg-black/25 hover:bg-[#9303C5]/35 transition-all duration-200"
                            >
                              <dt className="inline-flex items-center gap-2 text-[#F5EAFF] shrink-0">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-[#D46EFF]/45 bg-[#9303C5]/35 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
                                  <Mail className="w-3 h-3" />
                                </span>
                                <span className="text-[11px] font-medium text-[#F5EAFF] whitespace-nowrap">
                                  {STUDIO_COPY.aboutSection.labels.gmail[language]}
                                </span>
                              </dt>
                              <dd className="inline-flex items-center gap-1.5 min-w-0 text-[11px] sm:text-xs font-medium text-white">
                                <span className="truncate">{member.gmail}</span>
                                <ArrowUpRight className="w-3 h-3 text-[#E5C4FF] group-hover/link:text-white group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5 transition-all shrink-0" />
                              </dd>
                            </a>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Studio Roster — 25 Photo-Free Pending Role Cards */}
              <div className="pt-4 border-t border-[#9303C5]/25 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold tracking-wide text-[#DC80FF]">
                      {STUDIO_COPY.aboutSection.rosterKicker[language]}
                    </p>
                    <h3 className="font-display text-lg sm:text-xl font-bold tracking-tight text-white">
                      {STUDIO_COPY.aboutSection.rosterHeading[language]}
                    </h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {STUDIO_COPY.aboutSection.pendingRoles.map((pendingRole, idx) => (
                    <div
                      key={pendingRole.id}
                      className="group relative flex flex-col justify-between overflow-hidden rounded-xl border border-[#9303C5]/40 bg-[linear-gradient(158deg,#02060E_0%,#22043D_56%,#6B0392_100%)] p-4 shadow-[0_18px_38px_-18px_rgba(147,3,197,0.38),inset_0_1px_0_rgba(255,255,255,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D46EFF]/80 hover:shadow-[0_22px_48px_-16px_rgba(147,3,197,0.55),inset_0_1px_0_rgba(255,255,255,0.2)]"
                    >
                      <div
                        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#D46EFF]/55 group-hover:via-white/80 to-transparent transition-colors duration-200"
                        aria-hidden="true"
                      />

                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-semibold text-[#E59EFF] tabular-nums shrink-0">
                            {String(idx + 2).padStart(2, '0')}.
                          </span>
                          <span className="text-[11px] font-medium text-[#D7B5F8] truncate">
                            {pendingRole.department[language]}
                          </span>
                          <span
                            className="h-px flex-1 bg-gradient-to-r from-[#D46EFF]/40 to-transparent"
                            aria-hidden="true"
                          />
                          <span className="font-mono text-[11px] font-semibold text-[#F1D8FF] shrink-0 whitespace-nowrap">
                            {STUDIO_COPY.aboutSection.pendingBadge[language]}
                          </span>
                        </div>

                        <h4 className="font-display text-[15px] font-bold tracking-tight leading-snug text-white group-hover:text-[#F5EAFF] transition-colors">
                          {pendingRole.title}
                        </h4>
                      </div>

                      <div className="mt-3.5 pt-2.5 border-t border-white/15 flex items-center justify-between gap-3">
                        <span className="text-[11px] text-[#DEC2F8] truncate">
                          {STUDIO_COPY.aboutSection.rosterNote[language]}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleApplyForPendingRole(pendingRole)}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F5EAFF] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{STUDIO_COPY.aboutSection.applyAction[language]}</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Quiet Footer + Premium Bottom Current Address */}
        <footer className="relative z-10 border-t border-[#9303C5]/25 bg-[#02060E]/95 backdrop-blur-md">
          <div className="mx-auto max-w-[1200px] px-6 pt-10 pb-12">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <BrandMark framed frameClassName="w-9 h-9 rounded-xl p-1.5" />
                <div>
                  <div className="font-display text-sm font-bold text-white">
                    {STUDIO_COPY.brandName}
                  </div>
                  <div className="text-xs text-[#C9A6EA]">
                    {STUDIO_COPY.tagline} ·{' '}
                    {language === 'en' ? 'Bogura, Bangladesh' : 'বগুড়া, বাংলাদেশ'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs text-[#C9A6EA]">
                <a href="#top" className="hover:text-white transition-colors">
                  {STUDIO_COPY.nav.overview[language]}
                </a>
                <a href="#impact" className="hover:text-white transition-colors">
                  {STUDIO_COPY.nav.impact[language]}
                </a>
                <a href="#apps" className="hover:text-white transition-colors">
                  {STUDIO_COPY.nav.apps[language]}
                </a>
                <a href="#contact" className="hover:text-white transition-colors">
                  {STUDIO_COPY.nav.contact[language]}
                </a>
                <a href="#about" className="hover:text-white transition-colors">
                  {STUDIO_COPY.nav.about[language]}
                </a>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setLanguage(language === 'en' ? 'bn' : 'en')}
                  className="font-medium text-[#E28AFF] hover:text-white transition-colors cursor-pointer"
                >
                  {language === 'en' ? 'বাংলায় দেখুন' : 'Switch to English'}
                </button>
              </div>

              <div className="text-xs text-[#9D78C4]">
                © {new Date().getFullYear()} Krelqon. All rights reserved.
              </div>
            </div>

            {/* Very Bottom Flagship Studio Address Showcase */}
            <div className="mt-10 pt-8 border-t border-[#9303C5]/25">
              <div className="relative overflow-hidden rounded-2xl border border-[#D46EFF]/45 bg-[linear-gradient(155deg,#02060E_0%,#3C035E_52%,#9303C5_100%)] p-6 sm:p-8 shadow-[0_26px_70px_-24px_rgba(147,3,197,0.5),inset_0_1px_0_rgba(255,255,255,0.18)]">
                <div
                  className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#F1D8FF]/75 via-[#D46EFF]/60 to-transparent"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-x-20 bottom-0 h-px bg-gradient-to-r from-transparent via-[#9303C5]/60 to-transparent"
                  aria-hidden="true"
                />

                {/* Top Plaque Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/15">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#D46EFF]/40 bg-[#9303C5]/30 text-[#F5EAFF]">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <p className="font-display text-xs font-semibold tracking-[0.14em] text-[#F5EAFF]">
                      {STUDIO_COPY.currentAddress.kicker[language]}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 text-xs font-medium text-[#F5EAFF]">
                    <BrandMark framed frameClassName="w-6 h-6 rounded-md p-1" />
                    <span>{STUDIO_COPY.currentAddress.subline[language]}</span>
                  </div>
                </div>

                {/* Main Architectural Split */}
                <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                  <div className="lg:col-span-8 space-y-5">
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-[#F5EAFF] to-[#E5B8FF] bg-clip-text text-transparent [text-wrap:balance]">
                        {STUDIO_COPY.currentAddress.primaryLine[language]}
                      </p>
                      <p className="mt-1 font-display text-base sm:text-lg font-medium text-[#F5EAFF]">
                        {STUDIO_COPY.currentAddress.secondaryLine[language]}
                      </p>
                    </div>

                    {/* Structured Locality Breakdown */}
                    <dl className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-4 border-t border-white/15">
                      {STUDIO_COPY.currentAddress.segments.map((segment) => (
                        <div key={segment.label.en}>
                          <dt className="text-[11px] font-medium text-[#E5C4FF]">
                            {segment.label[language]}
                          </dt>
                          <dd className="mt-0.5 text-sm font-semibold text-white">
                            {segment.value[language]}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="lg:col-span-4 lg:border-l lg:border-white/15 lg:pl-7 flex flex-col items-start lg:items-end gap-4 border-t lg:border-t-0 border-white/15 pt-5 lg:pt-0">
                    <div className="lg:text-right">
                      <p className="text-xs font-medium text-[#E5C4FF]">
                        {STUDIO_COPY.currentAddress.directLabel[language]}
                      </p>
                      <a
                        href="mailto:helloitshaldertechlabs@gmail.com"
                        className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-white hover:text-[#F1D8FF] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#E5C4FF] shrink-0" />
                        <span>helloitshaldertechlabs@gmail.com</span>
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border border-white/45 bg-gradient-to-b from-white to-[#F3E2FF] hover:from-white hover:to-white text-xs font-bold text-[#4B026E] shadow-[0_10px_24px_-8px_rgba(2,6,14,0.65)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      {copiedAddress ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                          <span>{STUDIO_COPY.currentAddress.copiedLabel[language]}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#68028F] shrink-0" />
                          <span>{STUDIO_COPY.currentAddress.copyLabel[language]}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
