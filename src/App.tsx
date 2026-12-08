import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AppWindow,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Globe,
  Handshake,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { BrandMark } from './components/BrandMark';
import { StudioVideoPlayer } from './components/StudioVideoPlayer';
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

export default function App() {
  const [language, setLanguage] = useState<Language>('en');

  // Contact form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [topic, setTopic] = useState(STUDIO_COPY.contactForm.topics[0].value);
  const [role, setRole] = useState(STUDIO_COPY.contactForm.roles[0].value);
  const [experience, setExperience] = useState(STUDIO_COPY.contactForm.experienceLevels[0].value);
  const [scope, setScope] = useState(STUDIO_COPY.contactForm.scopes[0].value);
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [message, setMessage] = useState('');
  const [portraitError, setPortraitError] = useState(false);
  const [aboutPhotoErrors, setAboutPhotoErrors] = useState<Record<string, boolean>>({});
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fallbackGmailUrl, setFallbackGmailUrl] = useState<string | null>(null);
  const [submittedInquiry, setSubmittedInquiry] = useState<{
    name: string;
    email: string;
    phone: string;
    topicLabel: string;
    detailLabel: string;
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

  const isCareerInquiry = topic === 'job' || topic === 'internship';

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

  const buildGmailComposeUrl = (params: {
    senderName: string;
    senderEmail: string;
    senderPhone: string;
    topicLabel: string;
    detailLabel: string;
    portfolio: string;
    bodyMessage: string;
  }) => {
    const subject = `HalderTechLabs Inquiry: ${params.topicLabel} — ${params.senderName}`;
    const body = [
      `Name: ${params.senderName}`,
      `Email: ${params.senderEmail}`,
      `Phone / WhatsApp: ${params.senderPhone}`,
      `Inquiry Type: ${params.topicLabel}`,
      params.detailLabel ? `Details: ${params.detailLabel}` : '',
      params.portfolio ? `Portfolio: ${params.portfolio}` : '',
      '',
      'Message:',
      params.bodyMessage,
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

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedPortfolio = portfolioUrl.trim();
    const trimmedMessage = message.trim();

    setFallbackGmailUrl(null);

    if (trimmedName.length < 2) {
      setFormError(
        language === 'en'
          ? 'Please enter your name (at least 2 characters).'
          : 'অনুগ্রহ করে আপনার নাম লিখুন (কমপক্ষে ২ অক্ষর)।'
      );
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      setFormError(
        language === 'en'
          ? 'Please enter a valid email address.'
          : 'অনুগ্রহ করে একটি সঠিক ইমেইল ঠিকানা দিন।'
      );
      return;
    }

    if (trimmedPhone.length < 7) {
      setFormError(
        language === 'en'
          ? 'Please enter a valid phone or WhatsApp number.'
          : 'অনুগ্রহ করে একটি সঠিক ফোন বা হোয়াটসঅ্যাপ নম্বর দিন।'
      );
      return;
    }

    if (trimmedPortfolio) {
      try {
        const parsed = new URL(trimmedPortfolio);
        if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
          throw new Error('Invalid scheme');
        }
      } catch {
        setFormError(
          language === 'en'
            ? 'Please enter a valid http:// or https:// portfolio link.'
            : 'অনুগ্রহ করে সঠিক http:// বা https:// পোর্টফোলিও লিংক দিন।'
        );
        return;
      }
    }

    if (trimmedMessage.length < 10) {
      setFormError(
        language === 'en'
          ? 'Please include a short brief (at least 10 characters).'
          : 'অনুগ্রহ করে আপনার বার্তাটি বিস্তারিত লিখুন (কমপক্ষে ১০ অক্ষর)।'
      );
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    const topicObj = STUDIO_COPY.contactForm.topics.find((item) => item.value === topic);
    const roleObj = STUDIO_COPY.contactForm.roles.find((item) => item.value === role);
    const expObj = STUDIO_COPY.contactForm.experienceLevels.find((item) => item.value === experience);
    const scopeObj = STUDIO_COPY.contactForm.scopes.find((item) => item.value === scope);

    const topicLabel = topicObj ? topicObj[language] : topic;
    const detailLabel = isCareerInquiry
      ? `${roleObj ? roleObj[language] : role} · ${expObj ? expObj[language] : experience}`
      : `${scopeObj ? scopeObj[language] : scope}`;

    const gmailComposeUrl = buildGmailComposeUrl({
      senderName: trimmedName,
      senderEmail: trimmedEmail,
      senderPhone: trimmedPhone,
      topicLabel,
      detailLabel,
      portfolio: trimmedPortfolio,
      bodyMessage: trimmedMessage,
    });

    let delivered = false;

    try {
      const apiResponse = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          topicLabel,
          detailLabel,
          portfolioUrl: trimmedPortfolio,
          message: trimmedMessage,
        }),
      });

      if (apiResponse.status === 400) {
        const errData = (await apiResponse.json().catch(() => ({}))) as { error?: string };
        setFormError(
          errData.error ||
            (language === 'en'
              ? 'Please check your entered information and try again.'
              : 'অনুগ্রহ করে আপনার তথ্যগুলো যাচাই করে আবার চেষ্টা করুন।')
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
      // Proceed to client relay when backend endpoint is unavailable
    }

    if (!delivered) {
      try {
        const relayResponse = await fetch(
          'https://formsubmit.co/ajax/helloitshaldertechlabs@gmail.com',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              name: trimmedName,
              email: trimmedEmail,
              phone: trimmedPhone,
              inquiry_type: topicLabel,
              details: detailLabel,
              portfolio: trimmedPortfolio || 'Not provided',
              message: trimmedMessage,
              _subject: `HalderTechLabs Inquiry: ${topicLabel} — ${trimmedName}`,
              _replyto: trimmedEmail,
              _template: 'table',
              _captcha: 'false',
            }),
          }
        );

        const relayData = (await relayResponse.json().catch(() => ({}))) as {
          success?: boolean | string;
          message?: string;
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
      setSubmittedInquiry({
        name: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        topicLabel,
        detailLabel,
        gmailComposeUrl,
      });
      return;
    }

    setFallbackGmailUrl(gmailComposeUrl);
    setFormError(
      language === 'en'
        ? 'Automatic delivery could not connect right now. Click the Gmail button below to send your message directly to helloitshaldertechlabs@gmail.com.'
        : 'স্বয়ংক্রিয়ভাবে বার্তা পাঠানো যায়নি। নিচের জিমেইল বাটনে ক্লিক করে সরাসরি helloitshaldertechlabs@gmail.com ঠিকানায় বার্তা পাঠান।'
    );
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setPortfolioUrl('');
    setMessage('');
    setFormError(null);
    setFallbackGmailUrl(null);
    setSubmittedInquiry(null);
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
      <div className="relative min-h-screen bg-[#030306] text-[#F4F4F7]">
        <AmbientBackdrop />

        {/* Top Bar Contract: Strictly 3 zones separated by gap-8 */}
        <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#040408]/80 backdrop-blur-2xl">
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#A855F7]/25 to-transparent"
            aria-hidden="true"
          />
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
            {/* Zone 1: Brand mark + Single-line brand wordmark */}
            <a
              href="#top"
              className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white hover:text-[#D8B4FE] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A855F7]"
            >
              <BrandMark className="w-7 h-7 shrink-0" />
              <span>{STUDIO_COPY.brandName}</span>
            </a>

            {/* Zone 2: Clean single-line nav links */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-6 lg:gap-8 text-sm font-medium text-slate-300"
            >
              <a
                href="#top"
                className="hover:text-white hover:underline underline-offset-8 decoration-[#A855F7] transition-colors whitespace-nowrap shrink-0"
              >
                {STUDIO_COPY.nav.overview[language]}
              </a>
              <a
                href="#impact"
                className="hover:text-white hover:underline underline-offset-8 decoration-[#A855F7] transition-colors whitespace-nowrap shrink-0"
              >
                {STUDIO_COPY.nav.impact[language]}
              </a>
              <a
                href="#apps"
                className="hover:text-white hover:underline underline-offset-8 decoration-[#A855F7] transition-colors whitespace-nowrap shrink-0"
              >
                {STUDIO_COPY.nav.apps[language]}
              </a>
              <a
                href="#contact"
                className="hover:text-white hover:underline underline-offset-8 decoration-[#A855F7] transition-colors whitespace-nowrap shrink-0"
              >
                {STUDIO_COPY.nav.contact[language]}
              </a>
              <a
                href="#about"
                className="hover:text-white hover:underline underline-offset-8 decoration-[#A855F7] transition-colors whitespace-nowrap shrink-0"
              >
                {STUDIO_COPY.nav.about[language]}
              </a>
            </nav>

            {/* Zone 3: 1 primary action */}
            <div className="flex items-center shrink-0">
              <a
                href="#contact"
                className="relative inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-lg border border-[#C084FC]/30 bg-gradient-to-b from-[#A855F7] to-[#7E22CE] hover:from-[#9333EA] hover:to-[#6B21A8] text-sm font-semibold text-white shadow-[0_10px_28px_-6px_rgba(147,51,234,0.6),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7]"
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
              <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
                <p className="text-xs sm:text-sm font-medium tracking-wide text-slate-400">
                  {STUDIO_COPY.hero.origin[language]}
                </p>

                <div
                  role="group"
                  aria-label="Language selector"
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0D0D15]/90 p-1 shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`relative min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      language === 'en'
                        ? 'text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {language === 'en' && (
                      <motion.span
                        layoutId="lang-pill"
                        transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                        className="absolute inset-0 rounded-md bg-[#9333EA]"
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
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {language === 'bn' && (
                      <motion.span
                        layoutId="lang-pill"
                        transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
                        className="absolute inset-0 rounded-md bg-[#9333EA]"
                      />
                    )}
                    <span className="relative z-10">বাংলা</span>
                  </button>
                </div>
              </div>

              {/* 2-Column Hero Split with items-stretch */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-6 flex flex-col justify-center space-y-6"
                >
                  <h1
                    className="font-display font-bold tracking-[-0.025em] leading-[1.18] pb-1 bg-gradient-to-b from-white via-[#F5F3FF] to-[#D8B4FE]/90 bg-clip-text text-transparent [text-wrap:balance]"
                    style={{ fontSize: 'clamp(2.25rem, 3.85vw, 3.6rem)' }}
                  >
                    {STUDIO_COPY.hero.headline[language]}
                  </h1>

                  <p className="max-w-xl text-base sm:text-lg leading-relaxed text-slate-300">
                    {STUDIO_COPY.hero.subheadline[language]}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2">
                    <a
                      href="#impact"
                      className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-lg border border-[#C084FC]/30 bg-gradient-to-b from-[#A855F7] to-[#7E22CE] hover:from-[#9333EA] hover:to-[#6B21A8] text-sm font-semibold text-white shadow-[0_14px_36px_-8px_rgba(147,51,234,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7]"
                    >
                      <span>{STUDIO_COPY.hero.primaryCta[language]}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>

                    <a
                      href="#contact"
                      className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-lg border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] hover:border-[#C084FC]/45 text-sm font-semibold text-slate-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7]"
                    >
                      <span>{STUDIO_COPY.hero.secondaryCta[language]}</span>
                    </a>
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT_EXPO }}
                  className="lg:col-span-6 flex"
                >
                  <StudioVideoPlayer />
                </motion.div>
              </div>

              {/* Full-width 4-Column Studio Snapshot Row below the hero split */}
              <div className="relative mt-16 overflow-hidden rounded-2xl border border-white/[0.11] bg-gradient-to-b from-[#12121D]/85 to-[#090910]/90 backdrop-blur-xl shadow-[0_24px_70px_-28px_rgba(0,0,0,0.9)]">
                <div
                  className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#C084FC]/45 to-transparent"
                  aria-hidden="true"
                />
                <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08]">
                  {STUDIO_COPY.hero.snapshot.map((stat, idx) => (
                    <div
                      key={idx}
                      className="py-6 px-5 lg:px-7 transition-colors duration-200 hover:bg-white/[0.02]"
                    >
                      <div className="font-display text-xl sm:text-2xl font-semibold tracking-tight bg-gradient-to-r from-white via-[#F5E8FF] to-[#D8B4FE] bg-clip-text text-transparent tabular-nums">
                        {stat.value}
                      </div>
                      <div className="mt-1.5 text-xs sm:text-sm text-slate-400">
                        {stat.label[language]}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Global Impact & Commitment to Bangladesh */}
          <section id="impact" className="relative border-t border-white/[0.08] bg-[#07070D]/70 backdrop-blur-sm">
            {/* Top subtle violet hairline accent */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A855F7]/40 to-transparent"
              aria-hidden="true"
            />

            <div className="mx-auto max-w-[1200px] px-6 py-20 lg:py-28 space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7 space-y-4">
                  <p className="text-xs font-semibold tracking-wide text-[#D8B4FE]">
                    {STUDIO_COPY.impactSection.kicker[language]}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                    {STUDIO_COPY.impactSection.heading[language]}
                  </h2>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                    {STUDIO_COPY.impactSection.intro[language]}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {IMPACT_PILLARS.map((pillar, index) => (
                  <motion.div
                    key={pillar.number}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.06,
                      ease: EASE_OUT_EXPO,
                    }}
                    className="group relative overflow-hidden rounded-2xl border border-white/[0.1] bg-[radial-gradient(ellipse_at_top,rgba(168,85,247,0.09),transparent_55%),linear-gradient(180deg,#141422_0%,#0B0B13_100%)] p-7 sm:p-8 space-y-4 shadow-[0_24px_60px_-28px_rgba(0,0,0,0.9)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C084FC]/45"
                  >
                    <div
                      className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/25 group-hover:via-[#E9D5FF]/70 to-transparent transition-colors"
                      aria-hidden="true"
                    />
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold text-[#D8B4FE] tabular-nums">
                        {pillar.number}.
                      </span>
                      <span
                        className="h-px flex-1 bg-gradient-to-r from-[#A855F7]/35 to-transparent"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-display text-xl font-bold tracking-tight text-white">
                      {pillar.title[language]}
                    </h3>
                    <p className="text-sm leading-relaxed text-slate-300">
                      {pillar.description[language]}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Websites & Apps Hub Section */}
          <section id="apps" className="relative border-t border-white/[0.08] bg-[#040409]/85">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C084FC]/45 to-transparent"
              aria-hidden="true"
            />

            <div className="mx-auto max-w-[1200px] px-6 py-20 lg:py-26 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7 space-y-4">
                  <p className="text-xs font-semibold tracking-wide text-[#D8B4FE]">
                    {APPS_COPY.kicker[language]}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                    {APPS_COPY.heading[language]}
                  </h2>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                    {APPS_COPY.intro[language]}
                  </p>
                </div>
              </div>

              {/* Filter & Add Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
                <div
                  role="group"
                  aria-label={APPS_COPY.heading[language]}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-[#0D0D15]/90 p-1"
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
                            ? 'bg-[#9333EA] text-white'
                            : 'text-slate-400 hover:text-white'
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
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-[#A855F7]/40 bg-[#9333EA]/15 hover:bg-[#9333EA]/25 hover:border-[#C084FC]/60 text-xs font-semibold text-white transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7]"
                >
                  {showAddAppForm ? (
                    <>
                      <X className="w-3.5 h-3.5 text-[#D8B4FE]" />
                      <span>{APPS_COPY.closeAddBtn[language]}</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5 text-[#D8B4FE]" />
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
                  className="relative overflow-hidden rounded-2xl border border-[#C084FC]/25 bg-[radial-gradient(ellipse_at_top,rgba(147,51,234,0.12),transparent_60%),linear-gradient(180deg,#141422_0%,#0A0A12_100%)] p-6 sm:p-7 space-y-5 shadow-[0_24px_70px_-24px_rgba(0,0,0,0.9)]"
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-lg font-bold text-white">
                      {APPS_COPY.formTitle[language]}
                    </h3>
                  </div>

                  {newAppError && (
                    <div
                      role="alert"
                      className="flex items-center gap-2.5 rounded-lg border border-rose-500/40 bg-rose-950/30 p-3 text-xs sm:text-sm text-rose-200"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{newAppError}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="md:col-span-4 space-y-1.5">
                      <label htmlFor="hub-app-name" className="block text-xs font-medium text-slate-300">
                        {APPS_COPY.nameLabel[language]}
                      </label>
                      <input
                        id="hub-app-name"
                        type="text"
                        value={newAppName}
                        onChange={(e) => setNewAppName(e.target.value)}
                        placeholder={APPS_COPY.namePlaceholder[language]}
                        className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#06060A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/20 focus:outline-none transition-all"
                        required
                      />
                    </div>

                    <div className="md:col-span-5 space-y-1.5">
                      <label htmlFor="hub-app-url" className="block text-xs font-medium text-slate-300">
                        {APPS_COPY.urlLabel[language]}
                      </label>
                      <input
                        id="hub-app-url"
                        type="url"
                        value={newAppUrl}
                        onChange={(e) => setNewAppUrl(e.target.value)}
                        placeholder={APPS_COPY.urlPlaceholder[language]}
                        className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#06060A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/20 focus:outline-none transition-all"
                        required
                      />
                    </div>

                    <div className="md:col-span-3 space-y-1.5">
                      <span className="block text-xs font-medium text-slate-300">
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
                                  ? 'border-[#A855F7] bg-[#9333EA]/20 text-white'
                                  : 'border-white/12 bg-[#06060A] text-slate-400 hover:text-white'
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
                      <label htmlFor="hub-app-desc" className="block text-xs font-medium text-slate-300">
                        {APPS_COPY.descLabel[language]}
                      </label>
                      <input
                        id="hub-app-desc"
                        type="text"
                        value={newAppDescription}
                        onChange={(e) => setNewAppDescription(e.target.value)}
                        placeholder={APPS_COPY.descPlaceholder[language]}
                        className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#06060A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/20 focus:outline-none transition-all"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isSavingApp}
                      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-[#9333EA] hover:bg-[#7E22CE] disabled:opacity-65 text-xs sm:text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(147,51,234,0.55)] transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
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
                <div className="rounded-2xl border border-white/[0.09] bg-[#0B0B13]/80 p-10 text-center text-sm text-slate-400">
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
                        className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#F5E6D3]/30 bg-[radial-gradient(ellipse_at_top,rgba(245,230,211,0.13),transparent_58%),linear-gradient(180deg,#5A1024_0%,#2A0610_100%)] p-6 sm:p-7 shadow-[0_24px_60px_-24px_rgba(42,6,16,0.92)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#F5E6D3]/55"
                      >
                        <div
                          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#F5E6D3]/65 group-hover:via-[#FFF4E4]/90 to-transparent transition-colors"
                          aria-hidden="true"
                        />

                        <div className="space-y-4">
                          {/* Clean Unboxed Header Line (Zero-Pill Rule) */}
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono text-xs font-semibold text-[#F5E6D3] tabular-nums">
                              {String(idx + 1).padStart(2, '0')}.
                            </span>
                            <span className="text-xs font-medium text-[#E4CEB4] truncate">
                              {APPS_COPY.categoryLabels[appItem.category][language]}
                            </span>
                            <span
                              className="h-px flex-1 bg-gradient-to-r from-[#F5E6D3]/45 to-transparent"
                              aria-hidden="true"
                            />
                            {appItem.category === 'website' ? (
                              <Globe className="w-4 h-4 text-[#F5E6D3] shrink-0" />
                            ) : (
                              <AppWindow className="w-4 h-4 text-[#F5E6D3] shrink-0" />
                            )}
                          </div>

                          <div>
                            <h3 className="font-display text-xl font-bold tracking-tight text-[#FFF8EE] [text-wrap:balance]">
                              {appItem.name}
                            </h3>
                            <p className="mt-1 font-mono text-xs text-[#EAD7BE] truncate">
                              {extractHostname(appItem.url)}
                            </p>
                          </div>

                          <p className="text-sm leading-relaxed text-[#EFE0CE]">
                            {appItem.description ||
                              (language === 'en'
                                ? 'Official HalderTechLabs web platform ready to open and use.'
                                : 'HalderTechLabs-এর অফিসিয়াল ওয়েব প্ল্যাটফর্ম—ওপেন করে সরাসরি ব্যবহার করুন।')}
                          </p>
                        </div>

                        {/* Action Bar */}
                        <div className="mt-6 pt-4 border-t border-[#F5E6D3]/15 flex flex-wrap items-center gap-2">
                          <a
                            href={appItem.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 min-h-[42px] flex-1 px-4 py-2 rounded-lg border border-[#FFF4E4]/40 bg-gradient-to-b from-[#FAF0E1] to-[#E6CEAF] hover:from-[#FFFFFF] hover:to-[#F3DFC4] text-xs font-bold text-[#3B0816] shadow-[0_10px_24px_-8px_rgba(245,230,211,0.38)] transition-all whitespace-nowrap"
                          >
                            <span>{APPS_COPY.openBtn[language]}</span>
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleCopyAppUrl(appItem)}
                            aria-label={APPS_COPY.copyBtn[language]}
                            title={isCopied ? APPS_COPY.copiedBtn[language] : APPS_COPY.copyBtn[language]}
                            className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] px-2.5 rounded-lg border border-[#F5E6D3]/22 bg-[#F5E6D3]/[0.07] hover:bg-[#F5E6D3]/16 text-[#F5E6D3] hover:text-[#FFF8EE] transition-colors cursor-pointer"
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
                              className="inline-flex items-center justify-center min-h-[42px] min-w-[42px] px-2.5 rounded-lg border border-[#F5E6D3]/22 bg-[#F5E6D3]/[0.07] hover:bg-rose-950/50 hover:border-rose-300/40 text-[#E4CEB4] hover:text-white transition-colors cursor-pointer"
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
          <section id="contact" className="relative border-t border-white/[0.08] bg-transparent">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent"
              aria-hidden="true"
            />

            <div className="mx-auto max-w-[1200px] px-6 py-20 lg:py-28">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-center">
                {/* Left: Partner & Job CTA Copy + Unboxed Pointing Cutout */}
                <div className="lg:col-span-5 space-y-5">
                  <div className="space-y-3.5">
                    <p className="text-xs font-semibold tracking-wide text-[#C084FC]">
                      {STUDIO_COPY.ctaSection.kicker[language]}
                    </p>
                    <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
                      {STUDIO_COPY.ctaSection.headline[language]}
                    </h2>
                    <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                      {STUDIO_COPY.ctaSection.description[language]}
                    </p>
                  </div>

                  {/* Unboxed Seamless Cutout pointing directly at the Job & Partnership Box */}
                  <div className="relative w-full max-w-[420px] lg:-mr-2">
                    {/* First-person speech callout box positioned directly above the founder's head */}
                    <button
                      type="button"
                      onClick={() => document.getElementById('contact-name')?.focus()}
                      className="group relative z-20 mb-3 sm:mb-0 sm:absolute sm:top-16 sm:right-2 sm:left-10 text-left rounded-2xl border border-[#C084FC]/50 bg-gradient-to-b from-[#171728]/95 to-[#10101C]/95 px-4 py-3 shadow-[0_18px_48px_-12px_rgba(147,51,234,0.5),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-md transition-all duration-150 hover:border-[#E9D5FF]/70 hover:from-[#1B1B30] hover:to-[#131322] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7]"
                    >
                      <span className="block font-display text-sm sm:text-base font-bold text-white">
                        {language === 'en'
                          ? '“Share your information right here!”'
                          : '“আপনার তথ্য এখানে দিন!”'}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-[#D8B4FE] group-hover:text-white transition-colors">
                        <span>
                          {language === 'en'
                            ? 'Apply for a job or start a partnership'
                            : 'চাকরি বা অংশীদারিত্বের জন্য পাশের ফর্মটি পূরণ করুন'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                      </span>
                      {/* Larger downward speech pointer pointing toward the speaker */}
                      <svg
                        viewBox="0 0 32 18"
                        fill="none"
                        aria-hidden="true"
                        className="hidden sm:block absolute -bottom-[17px] left-14 w-8 h-[18px]"
                      >
                        <path d="M1 0L16 16L31 0" fill="#10101C" />
                        <path
                          d="M1 0L16 16L31 0"
                          stroke="#C084FC"
                          strokeOpacity="0.55"
                          strokeWidth="1.5"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>

                    {!portraitError ? (
                      <div
                        className="relative aspect-[4/5] w-full overflow-hidden mix-blend-lighten"
                        style={{
                          maskImage:
                            'linear-gradient(to bottom, transparent 0%, black 10%, black 78%, transparent 100%)',
                          WebkitMaskImage:
                            'linear-gradient(to bottom, transparent 0%, black 10%, black 78%, transparent 100%)',
                        }}
                      >
                        <img
                          src="/src/assets/images/founder_pointing_black_1796032833680.jpg"
                          alt={
                            language === 'en'
                              ? 'HalderTechLabs founder pointing directly toward the Job and Partnership application box'
                              : 'চাকরি ও অংশীদারিত্বের আবেদন ফরমের দিকে নির্দেশ করছেন HalderTechLabs-এর প্রতিষ্ঠাতা'
                          }
                          referrerPolicy="no-referrer"
                          onError={() => setPortraitError(true)}
                          className="h-full w-full object-cover object-bottom"
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[4/5] w-full flex-col items-center justify-center p-6 text-center">
                        <BrandMark className="w-10 h-10 mb-3" />
                        <p className="font-display text-base font-semibold text-white">
                          HalderTechLabs
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {language === 'en' ? 'Bogura, Bangladesh' : 'বগুড়া, বাংলাদেশ'}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t border-white/[0.08] space-y-2.5 text-sm text-slate-300">
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#A855F7]/25 bg-[#9333EA]/12 text-[#D8B4FE]">
                        <MapPin className="w-4 h-4" />
                      </span>
                      <span>
                        {language === 'en'
                          ? 'Bogura, Bangladesh — Serving Players Worldwide'
                          : 'বগুড়া, বাংলাদেশ — বিশ্বব্যাপী গেমারদের জন্য'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#A855F7]/25 bg-[#9333EA]/12 text-[#D8B4FE]">
                        <Globe className="w-4 h-4" />
                      </span>
                      <span>
                        {language === 'en'
                          ? 'Export-Focused Interactive Entertainment Studio'
                          : 'আন্তর্জাতিক রপ্তানিমুখী গেম ডেভেলপমেন্ট স্টুডিও'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#A855F7]/25 bg-[#9333EA]/12 text-[#D8B4FE]">
                        <Mail className="w-4 h-4" />
                      </span>
                      <a
                        href="mailto:helloitshaldertechlabs@gmail.com"
                        className="text-slate-100 hover:text-[#D8B4FE] transition-colors font-medium"
                      >
                        helloitshaldertechlabs@gmail.com
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right: Validated Contact Form with Tactile Job & Partnership Selector */}
                <div className="relative overflow-hidden lg:col-span-7 rounded-2xl border border-white/[0.12] bg-[radial-gradient(ellipse_at_top,rgba(147,51,234,0.1),transparent_55%),linear-gradient(180deg,#131320_0%,#090910_100%)] p-6 sm:p-8 shadow-[0_30px_90px_-28px_rgba(0,0,0,0.92)]">
                  <div
                    className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#E9D5FF]/55 to-transparent"
                    aria-hidden="true"
                  />

                  {submittedInquiry ? (
                    <div className="py-10 space-y-5">
                      <div className="inline-flex items-center gap-2 text-emerald-400">
                        <CheckCircle2 className="w-5 h-5" />
                        <span className="text-sm font-semibold">
                          {STUDIO_COPY.contactForm.successTitle[language]}
                        </span>
                      </div>
                      <h3 className="font-display text-2xl font-bold text-white">
                        {submittedInquiry.name}
                      </h3>
                      <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                        {STUDIO_COPY.contactForm.successBody[language]}
                      </p>
                      <div className="pt-4 border-t border-white/10 text-xs text-slate-400 space-y-1.5">
                        <div>
                          {language === 'en' ? 'Email:' : 'ইমেইল:'}{' '}
                          <span className="text-slate-200">{submittedInquiry.email}</span>
                        </div>
                        <div>
                          {language === 'en' ? 'Phone:' : 'ফোন:'}{' '}
                          <span className="text-slate-200">{submittedInquiry.phone}</span>
                        </div>
                        <div>
                          {language === 'en' ? 'Inquiry Type:' : 'বিষয়:'}{' '}
                          <span className="text-slate-200">{submittedInquiry.topicLabel}</span>
                        </div>
                        <div>
                          {language === 'en' ? 'Details:' : 'বিবরণ:'}{' '}
                          <span className="text-slate-200">{submittedInquiry.detailLabel}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={resetForm}
                          className="min-h-[40px] px-4 py-2 rounded-lg border border-white/15 text-sm font-medium text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                        >
                          {STUDIO_COPY.contactForm.sendAnother[language]}
                        </button>
                        <a
                          href={submittedInquiry.gmailComposeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-[#A855F7]/35 bg-[#9333EA]/12 text-xs font-medium text-[#E9D5FF] hover:bg-[#9333EA]/25 transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5 shrink-0" />
                          <span>{STUDIO_COPY.contactForm.openGmailLabel[language]}</span>
                        </a>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} noValidate className="space-y-5">
                      <h3 className="font-display text-xl font-bold text-white">
                        {STUDIO_COPY.contactForm.title[language]}
                      </h3>

                      {formError && (
                        <div
                          role="alert"
                          className="flex items-start gap-2.5 rounded-lg border border-rose-500/40 bg-rose-950/30 p-3.5 text-sm text-rose-200"
                        >
                          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                          <div className="space-y-2.5">
                            <p>{formError}</p>
                            {fallbackGmailUrl && (
                              <a
                                href={fallbackGmailUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#9333EA] hover:bg-[#7E22CE] text-xs font-semibold text-white transition-colors"
                              >
                                <Mail className="w-3.5 h-3.5 shrink-0" />
                                <span>{STUDIO_COPY.contactForm.openGmailLabel[language]}</span>
                              </a>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Tactile 2x2 Inquiry Type Selector Grid */}
                      <div className="space-y-2">
                        <span className="block text-xs font-medium text-slate-300">
                          {STUDIO_COPY.contactForm.topicLabel[language]}
                        </span>
                        <div
                          role="radiogroup"
                          aria-label={STUDIO_COPY.contactForm.topicLabel[language]}
                          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5"
                        >
                          {STUDIO_COPY.contactForm.topics.map((item) => {
                            const selected = topic === item.value;
                            const isJob = item.value === 'job' || item.value === 'internship';
                            return (
                              <button
                                key={item.value}
                                type="button"
                                role="radio"
                                aria-checked={selected}
                                onClick={() => setTopic(item.value)}
                                className={`flex items-center justify-between gap-2.5 min-h-[44px] px-3.5 py-2.5 rounded-xl border text-left text-xs font-medium transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7] ${
                                  selected
                                    ? 'border-[#A855F7] bg-[#9333EA]/15 text-white'
                                    : 'border-white/10 bg-[#07070C] text-slate-300 hover:border-white/25 hover:text-white'
                                }`}
                              >
                                <span className="inline-flex items-center gap-2 min-w-0">
                                  {isJob ? (
                                    <Briefcase
                                      className={`w-3.5 h-3.5 shrink-0 ${
                                        selected ? 'text-[#C084FC]' : 'text-slate-500'
                                      }`}
                                    />
                                  ) : (
                                    <Handshake
                                      className={`w-3.5 h-3.5 shrink-0 ${
                                        selected ? 'text-[#C084FC]' : 'text-slate-500'
                                      }`}
                                    />
                                  )}
                                  <span className="truncate">{item[language]}</span>
                                </span>
                                {selected && <Check className="w-3.5 h-3.5 text-[#C084FC] shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Name & Email */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="contact-name"
                            className="block text-xs font-medium text-slate-300"
                          >
                            {STUDIO_COPY.contactForm.nameLabel[language]}
                          </label>
                          <input
                            id="contact-name"
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={STUDIO_COPY.contactForm.namePlaceholder[language]}
                            className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#06060A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/20 focus:outline-none transition-all"
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="contact-email"
                            className="block text-xs font-medium text-slate-300"
                          >
                            {STUDIO_COPY.contactForm.emailLabel[language]}
                          </label>
                          <input
                            id="contact-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder={STUDIO_COPY.contactForm.emailPlaceholder[language]}
                            className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#06060A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/20 focus:outline-none transition-all"
                            required
                          />
                        </div>
                      </div>

                      {/* Phone & Portfolio / Website */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label
                            htmlFor="contact-phone"
                            className="block text-xs font-medium text-slate-300"
                          >
                            {STUDIO_COPY.contactForm.phoneLabel[language]}
                          </label>
                          <input
                            id="contact-phone"
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder={STUDIO_COPY.contactForm.phonePlaceholder[language]}
                            className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#06060A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/20 focus:outline-none transition-all"
                            required
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="contact-portfolio"
                            className="block text-xs font-medium text-slate-300"
                          >
                            {STUDIO_COPY.contactForm.portfolioLabel[language]}
                          </label>
                          <input
                            id="contact-portfolio"
                            type="url"
                            value={portfolioUrl}
                            onChange={(e) => setPortfolioUrl(e.target.value)}
                            placeholder={STUDIO_COPY.contactForm.portfolioPlaceholder[language]}
                            className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#06060A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/20 focus:outline-none transition-all"
                          />
                        </div>
                      </div>

                      {/* Contextual Job vs Partnership Fields */}
                      {isCareerInquiry ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label
                              htmlFor="contact-role"
                              className="block text-xs font-medium text-slate-300"
                            >
                              {STUDIO_COPY.contactForm.roleLabel[language]}
                            </label>
                            <select
                              id="contact-role"
                              value={role}
                              onChange={(e) => setRole(e.target.value)}
                              className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#06060A] px-3.5 py-2.5 text-sm text-white focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/20 focus:outline-none transition-all"
                            >
                              {STUDIO_COPY.contactForm.roles.map((item) => (
                                <option key={item.value} value={item.value}>
                                  {item[language]}
                                </option>
                              ))}
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label
                              htmlFor="contact-experience"
                              className="block text-xs font-medium text-slate-300"
                            >
                              {STUDIO_COPY.contactForm.experienceLabel[language]}
                            </label>
                            <select
                              id="contact-experience"
                              value={experience}
                              onChange={(e) => setExperience(e.target.value)}
                              className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#06060A] px-3.5 py-2.5 text-sm text-white focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/20 focus:outline-none transition-all"
                            >
                              {STUDIO_COPY.contactForm.experienceLevels.map((item) => (
                                <option key={item.value} value={item.value}>
                                  {item[language]}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <label
                            htmlFor="contact-scope"
                            className="block text-xs font-medium text-slate-300"
                          >
                            {STUDIO_COPY.contactForm.scopeLabel[language]}
                          </label>
                          <select
                            id="contact-scope"
                            value={scope}
                            onChange={(e) => setScope(e.target.value)}
                            className="w-full min-h-[44px] rounded-lg border border-white/12 bg-[#06060A] px-3.5 py-2.5 text-sm text-white focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/20 focus:outline-none transition-all"
                          >
                            {STUDIO_COPY.contactForm.scopes.map((item) => (
                              <option key={item.value} value={item.value}>
                                {item[language]}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      <div className="space-y-1.5">
                        <label
                          htmlFor="contact-message"
                          className="block text-xs font-medium text-slate-300"
                        >
                          {STUDIO_COPY.contactForm.messageLabel[language]}
                        </label>
                        <textarea
                          id="contact-message"
                          rows={4}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder={STUDIO_COPY.contactForm.messagePlaceholder[language]}
                          className="w-full rounded-lg border border-white/12 bg-[#06060A] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-[#A855F7] focus:ring-2 focus:ring-[#A855F7]/20 focus:outline-none transition-all resize-y"
                          required
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-[#9333EA] hover:bg-[#7E22CE] disabled:opacity-65 disabled:cursor-not-allowed text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(147,51,234,0.55)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7]"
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

                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                          <Mail className="w-3.5 h-3.5 text-[#C084FC] shrink-0" />
                          <span>{STUDIO_COPY.contactForm.directTargetNote[language]}</span>
                        </span>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* About Us — Leadership & Direct Contact Section */}
          <section id="about" className="relative border-t border-white/[0.08] bg-[#07070D]/70 backdrop-blur-sm">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A855F7]/40 to-transparent"
              aria-hidden="true"
            />

            <div className="mx-auto max-w-[1200px] px-6 py-16 lg:py-22 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7 space-y-3">
                  <p className="text-xs font-semibold tracking-wide text-[#D8B4FE]">
                    {STUDIO_COPY.aboutSection.kicker[language]}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                    {STUDIO_COPY.aboutSection.heading[language]}
                  </h2>
                </div>
                <div className="lg:col-span-5">
                  <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                    {STUDIO_COPY.aboutSection.intro[language]}
                  </p>
                </div>
              </div>

              <div className="mx-auto max-w-[800px] grid grid-cols-1 sm:grid-cols-2 gap-6">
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
                    className="group relative overflow-hidden rounded-2xl border border-white/[0.13] bg-[radial-gradient(ellipse_at_top,rgba(168,85,247,0.14),transparent_58%),linear-gradient(180deg,#151524_0%,#090910_100%)] p-4 sm:p-5 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.95)] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#C084FC]/55 hover:shadow-[0_32px_90px_-24px_rgba(147,51,234,0.36)]"
                  >
                    <div
                      className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#E9D5FF]/65 to-transparent"
                      aria-hidden="true"
                    />
                    <div
                      className="pointer-events-none absolute inset-x-14 bottom-0 h-px bg-gradient-to-r from-transparent via-[#9333EA]/35 to-transparent"
                      aria-hidden="true"
                    />

                    {/* Studio Gallery Portrait Frame */}
                    {member.photo && !aboutPhotoErrors[member.id] ? (
                      <div className="relative mb-4 h-72 sm:h-80 w-full overflow-hidden rounded-xl border border-white/[0.12] bg-[#050509] shadow-[0_18px_45px_-18px_rgba(147,51,234,0.5)]">
                        <div
                          className="pointer-events-none absolute inset-x-8 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent"
                          aria-hidden="true"
                        />
                        <img
                          src={member.photo}
                          alt={member.name[language]}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setAboutPhotoErrors((prev) => ({ ...prev, [member.id]: true }))
                          }
                          className="h-full w-full object-cover object-[50%_42%] contrast-[1.03] saturate-[1.04] transition-transform duration-500 group-hover:scale-[1.025]"
                        />
                        <div
                          className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10"
                          aria-hidden="true"
                        />
                        <div
                          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#090910]/90 via-[#090910]/30 to-transparent"
                          aria-hidden="true"
                        />
                      </div>
                    ) : (
                      <div className="mb-4 flex h-72 sm:h-80 w-full items-center justify-center rounded-xl border border-white/10 bg-[#050509] text-[#C084FC]">
                        <User className="w-10 h-10" />
                      </div>
                    )}

                    {/* Executive Role & Identity Header */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <BrandMark className="w-3.5 h-3.5 shrink-0" />
                        <p className="font-display text-[11px] font-semibold tracking-[0.12em] uppercase bg-gradient-to-r from-[#F5E8FF] via-[#D8B4FE] to-[#A855F7] bg-clip-text text-transparent truncate">
                          {member.role[language]}
                        </p>
                        <span
                          className="h-px flex-1 bg-gradient-to-r from-[#A855F7]/35 to-transparent"
                          aria-hidden="true"
                        />
                        <span className="font-mono text-[10px] font-medium text-slate-500 tabular-nums shrink-0">
                          0{index + 1}
                        </span>
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold tracking-tight leading-[1.2] bg-gradient-to-r from-white via-[#F5E8FF] to-[#E9D5FF] bg-clip-text text-transparent">
                        {member.name[language]}
                      </h3>
                    </div>

                    {/* Architectural Hairline-Divided Executive Details */}
                    <dl className="mt-4 border-t border-white/[0.08] divide-y divide-white/[0.08] text-xs sm:text-sm">
                      <div className="grid grid-cols-2 divide-x divide-white/[0.08]">
                        <div className="py-2.5 pr-3">
                          <dt className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                            {STUDIO_COPY.aboutSection.labels.role[language]}
                          </dt>
                          <dd className="mt-0.5 font-display text-xs font-semibold text-slate-100 truncate">
                            {member.role[language]}
                          </dd>
                        </div>

                        <div className="py-2.5 pl-3">
                          <dt className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                            {STUDIO_COPY.aboutSection.labels.age[language]}
                          </dt>
                          <dd className="mt-0.5 font-display text-xs sm:text-sm font-semibold text-white tabular-nums">
                            {member.age[language]}
                          </dd>
                        </div>
                      </div>

                      <a
                        href={`tel:${member.mobile.replace(/[^+\d]/g, '')}`}
                        className="flex items-center justify-between gap-3 py-2.5 transition-colors hover:bg-white/[0.025] -mx-2 px-2 rounded-lg"
                      >
                        <dt className="inline-flex items-center gap-2.5 text-slate-300">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#A855F7]/30 bg-[#9333EA]/14 text-[#D8B4FE]">
                            <Phone className="w-3 h-3" />
                          </span>
                          <span className="text-xs font-medium text-slate-400">
                            {STUDIO_COPY.aboutSection.labels.mobile[language]}
                          </span>
                        </dt>
                        <dd className="font-mono text-xs sm:text-sm font-medium text-white tabular-nums">
                          {member.mobile}
                        </dd>
                      </a>

                      <a
                        href={`mailto:${member.gmail}`}
                        className="flex items-center justify-between gap-3 py-2.5 transition-colors hover:bg-white/[0.025] -mx-2 px-2 rounded-lg"
                      >
                        <dt className="inline-flex items-center gap-2.5 text-slate-300 shrink-0">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#A855F7]/30 bg-[#9333EA]/14 text-[#D8B4FE]">
                            <Mail className="w-3 h-3" />
                          </span>
                          <span className="text-xs font-medium text-slate-400">
                            {STUDIO_COPY.aboutSection.labels.gmail[language]}
                          </span>
                        </dt>
                        <dd className="text-xs font-medium text-slate-100 break-all text-right">
                          {member.gmail}
                        </dd>
                      </a>
                    </dl>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        </main>

        {/* Quiet Footer + Premium Bottom Current Address */}
        <footer className="relative z-10 border-t border-white/[0.08] bg-[#040407]/85 backdrop-blur-md">
          <div className="mx-auto max-w-[1200px] px-6 pt-10 pb-12">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="flex items-center gap-3">
                <BrandMark className="w-7 h-7 shrink-0" />
                <div>
                  <div className="font-display text-sm font-bold text-white">
                    {STUDIO_COPY.brandName}
                  </div>
                  <div className="text-xs text-slate-400">
                    {STUDIO_COPY.tagline} ·{' '}
                    {language === 'en' ? 'Bogura, Bangladesh' : 'বগুড়া, বাংলাদেশ'}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs text-slate-400">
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
                  className="text-slate-300 hover:text-[#C084FC] transition-colors cursor-pointer"
                >
                  {language === 'en' ? 'বাংলায় দেখুন' : 'Switch to English'}
                </button>
              </div>

              <div className="text-xs text-slate-500">
                © {new Date().getFullYear()} HalderTechLabs. All rights reserved.
              </div>
            </div>

            {/* Very Bottom Flagship Studio Address Showcase */}
            <div className="mt-10 pt-8 border-t border-white/[0.08]">
              <div className="relative overflow-hidden rounded-2xl border border-white/[0.14] bg-[radial-gradient(ellipse_at_top_left,rgba(168,85,247,0.14),transparent_52%),linear-gradient(160deg,#141422_0%,#090910_55%,#12121E_100%)] p-6 sm:p-8 shadow-[0_30px_90px_-28px_rgba(147,51,234,0.34)]">
                <div
                  className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-[#E9D5FF]/70 to-transparent"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-x-20 bottom-0 h-px bg-gradient-to-r from-transparent via-[#9333EA]/35 to-transparent"
                  aria-hidden="true"
                />

                {/* Top Plaque Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#A855F7]/30 bg-[#9333EA]/15 text-[#D8B4FE]">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <p className="font-display text-xs font-semibold tracking-[0.14em] text-[#D8B4FE]">
                      {STUDIO_COPY.currentAddress.kicker[language]}
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-2 text-xs font-medium text-slate-300">
                    <BrandMark className="w-4 h-4 shrink-0" />
                    <span>{STUDIO_COPY.currentAddress.subline[language]}</span>
                  </div>
                </div>

                {/* Main Architectural Split */}
                <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-7 items-center">
                  <div className="lg:col-span-8 space-y-5">
                    <div>
                      <p className="font-display text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-[#F5E8FF] to-[#D8B4FE] bg-clip-text text-transparent [text-wrap:balance]">
                        {STUDIO_COPY.currentAddress.primaryLine[language]}
                      </p>
                      <p className="mt-1 font-display text-base sm:text-lg font-medium text-slate-200">
                        {STUDIO_COPY.currentAddress.secondaryLine[language]}
                      </p>
                    </div>

                    {/* Structured Locality Breakdown */}
                    <dl className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-4 border-t border-white/[0.08]">
                      {STUDIO_COPY.currentAddress.segments.map((segment) => (
                        <div key={segment.label.en}>
                          <dt className="text-[11px] font-medium text-slate-400">
                            {segment.label[language]}
                          </dt>
                          <dd className="mt-0.5 text-sm font-semibold text-white">
                            {segment.value[language]}
                          </dd>
                        </div>
                      ))}
                    </dl>
                  </div>

                  <div className="lg:col-span-4 lg:border-l lg:border-white/[0.08] lg:pl-7 flex flex-col items-start lg:items-end gap-4 border-t lg:border-t-0 border-white/[0.08] pt-5 lg:pt-0">
                    <div className="lg:text-right">
                      <p className="text-xs font-medium text-slate-400">
                        {STUDIO_COPY.currentAddress.directLabel[language]}
                      </p>
                      <a
                        href="mailto:helloitshaldertechlabs@gmail.com"
                        className="mt-1 inline-flex items-center gap-2 text-sm font-medium text-slate-100 hover:text-[#D8B4FE] transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#C084FC] shrink-0" />
                        <span>helloitshaldertechlabs@gmail.com</span>
                      </a>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-lg border border-[#A855F7]/35 bg-[#9333EA]/15 hover:bg-[#9333EA]/25 hover:border-[#C084FC]/60 text-xs font-semibold text-white transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7]"
                    >
                      {copiedAddress ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{STUDIO_COPY.currentAddress.copiedLabel[language]}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-[#D8B4FE] shrink-0" />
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
