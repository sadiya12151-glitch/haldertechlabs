import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  Copy,
  Globe,
  Handshake,
  Mail,
  MapPin,
  Phone,
  User,
} from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { BrandMark } from './components/BrandMark';
import { StudioVideoPlayer } from './components/StudioVideoPlayer';
import {
  IMPACT_PILLARS,
  Language,
  STUDIO_COPY,
} from './data/studioContent';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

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
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedInquiry, setSubmittedInquiry] = useState<{
    name: string;
    email: string;
    phone: string;
    topicLabel: string;
    detailLabel: string;
  } | null>(null);

  const isCareerInquiry = topic === 'job' || topic === 'internship';

  useEffect(() => {
    document.documentElement.lang = language === 'bn' ? 'bn' : 'en';
  }, [language]);

  const handleContactSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedMessage = message.trim();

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

    if (trimmedMessage.length < 10) {
      setFormError(
        language === 'en'
          ? 'Please include a short brief (at least 10 characters).'
          : 'অনুগ্রহ করে আপনার বার্তাটি বিস্তারিত লিখুন (কমপক্ষে ১০ অক্ষর)।'
      );
      return;
    }

    setFormError(null);
    const topicObj = STUDIO_COPY.contactForm.topics.find((item) => item.value === topic);
    const roleObj = STUDIO_COPY.contactForm.roles.find((item) => item.value === role);
    const expObj = STUDIO_COPY.contactForm.experienceLevels.find((item) => item.value === experience);
    const scopeObj = STUDIO_COPY.contactForm.scopes.find((item) => item.value === scope);

    const detailLabel = isCareerInquiry
      ? `${roleObj ? roleObj[language] : role} · ${expObj ? expObj[language] : experience}`
      : `${scopeObj ? scopeObj[language] : scope}`;

    setSubmittedInquiry({
      name: trimmedName,
      email: trimmedEmail,
      phone: trimmedPhone,
      topicLabel: topicObj ? topicObj[language] : topic,
      detailLabel,
    });
  };

  const resetForm = () => {
    setName('');
    setEmail('');
    setPhone('');
    setPortfolioUrl('');
    setMessage('');
    setFormError(null);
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
      <div className="relative min-h-screen bg-[#040407] text-[#F4F4F7]">
        <AmbientBackdrop />

        {/* Top Bar Contract: Strictly 3 zones separated by gap-8 */}
        <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#050508]/75 backdrop-blur-xl">
          <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-8 px-6">
            {/* Zone 1: Brand mark + Single-line brand wordmark */}
            <a
              href="#top"
              className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white hover:text-[#C084FC] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A855F7]"
            >
              <BrandMark className="w-7 h-7 shrink-0" />
              <span>{STUDIO_COPY.brandName}</span>
            </a>

            {/* Zone 2: Clean single-line nav links */}
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300"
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
                className="inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-lg bg-[#9333EA] hover:bg-[#7E22CE] text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(147,51,234,0.55)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7]"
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
                    className="font-display font-bold tracking-[-0.025em] text-white leading-[1.1] [text-wrap:balance]"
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
                      className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-lg bg-[#9333EA] hover:bg-[#7E22CE] text-sm font-semibold text-white shadow-[0_12px_32px_-8px_rgba(147,51,234,0.6)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7]"
                    >
                      <span>{STUDIO_COPY.hero.primaryCta[language]}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>

                    <a
                      href="#contact"
                      className="inline-flex items-center gap-2 min-h-[44px] px-6 py-3 rounded-lg border border-white/15 bg-white/[0.03] hover:bg-white/[0.08] hover:border-white/25 text-sm font-semibold text-slate-100 transition-all duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7]"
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
              <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 rounded-2xl border border-white/[0.08] divide-y lg:divide-y-0 lg:divide-x divide-white/[0.08] bg-[#0B0B13]/65 backdrop-blur-md">
                {STUDIO_COPY.hero.snapshot.map((stat, idx) => (
                  <div key={idx} className="py-6 px-5 lg:px-7">
                    <div className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-white tabular-nums">
                      {stat.value}
                    </div>
                    <div className="mt-1.5 text-xs sm:text-sm text-slate-400">
                      {stat.label[language]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Global Impact & Commitment to Bangladesh */}
          <section id="impact" className="relative border-t border-white/[0.08] bg-[#08080F]/60 backdrop-blur-sm">
            {/* Top subtle violet hairline accent */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A855F7]/35 to-transparent"
              aria-hidden="true"
            />

            <div className="mx-auto max-w-[1200px] px-6 py-20 lg:py-28 space-y-12">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7 space-y-4">
                  <p className="text-xs font-semibold tracking-wide text-[#C084FC]">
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
                    className="group relative rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#13131E] to-[#0C0C14] p-7 sm:p-8 space-y-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#A855F7]/45"
                  >
                    <div
                      className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/20 group-hover:via-[#C084FC]/60 to-transparent transition-colors"
                      aria-hidden="true"
                    />
                    <span className="block font-mono text-xs font-medium text-[#C084FC] tabular-nums">
                      {pillar.number}.
                    </span>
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
                      className="group relative z-20 mb-3 sm:mb-0 sm:absolute sm:top-16 sm:right-2 sm:left-10 text-left rounded-2xl border border-[#A855F7]/50 bg-[#12121F]/95 px-4 py-3 shadow-[0_16px_44px_-12px_rgba(147,51,234,0.45)] backdrop-blur-md transition-all duration-150 hover:border-[#C084FC]/75 hover:bg-[#161628] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7]"
                    >
                      <span className="block font-display text-sm sm:text-base font-bold text-white">
                        {language === 'en'
                          ? '“Share your information right here!”'
                          : '“আপনার তথ্য এখানে দিন!”'}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1.5 text-xs text-[#C084FC] group-hover:text-white transition-colors">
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
                        <path d="M1 0L16 16L31 0" fill="#12121F" />
                        <path
                          d="M1 0L16 16L31 0"
                          stroke="#A855F7"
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

                  <div className="pt-2 border-t border-white/[0.08] space-y-3 text-sm text-slate-400">
                    <div className="flex items-center gap-3 pt-2">
                      <MapPin className="w-4 h-4 text-[#C084FC] shrink-0" />
                      <span>
                        {language === 'en'
                          ? 'Bogura, Bangladesh — Serving Players Worldwide'
                          : 'বগুড়া, বাংলাদেশ — বিশ্বব্যাপী গেমারদের জন্য'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Globe className="w-4 h-4 text-[#C084FC] shrink-0" />
                      <span>
                        {language === 'en'
                          ? 'Export-Focused Interactive Entertainment Studio'
                          : 'আন্তর্জাতিক রপ্তানিমুখী গেম ডেভেলপমেন্ট স্টুডিও'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Mail className="w-4 h-4 text-[#C084FC] shrink-0" />
                      <a
                        href="mailto:helloitshaldertechlabs@gmail.com"
                        className="text-slate-200 hover:text-[#C084FC] transition-colors"
                      >
                        helloitshaldertechlabs@gmail.com
                      </a>
                    </div>
                  </div>
                </div>

                {/* Right: Validated Contact Form with Tactile Job & Partnership Selector */}
                <div className="relative lg:col-span-7 rounded-2xl border border-white/[0.1] bg-gradient-to-b from-[#12121D] to-[#0A0A11] p-6 sm:p-8 shadow-[0_24px_70px_-25px_rgba(0,0,0,0.85)]">
                  <div
                    className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#C084FC]/45 to-transparent"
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
                      <button
                        type="button"
                        onClick={resetForm}
                        className="min-h-[40px] px-4 py-2 rounded-lg border border-white/15 text-sm font-medium text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                      >
                        {STUDIO_COPY.contactForm.sendAnother[language]}
                      </button>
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
                          <span>{formError}</span>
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

                      <button
                        type="submit"
                        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-lg bg-[#9333EA] hover:bg-[#7E22CE] text-sm font-semibold text-white shadow-[0_10px_28px_-8px_rgba(147,51,234,0.55)] transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A855F7]"
                      >
                        <span>{STUDIO_COPY.contactForm.submitBtn[language]}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </form>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* About Us — Leadership & Direct Contact Section */}
          <section id="about" className="relative border-t border-white/[0.08] bg-[#08080F]/60 backdrop-blur-sm">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#A855F7]/35 to-transparent"
              aria-hidden="true"
            />

            <div className="mx-auto max-w-[1200px] px-6 py-16 lg:py-20 space-y-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                <div className="lg:col-span-7 space-y-3">
                  <p className="text-xs font-semibold tracking-wide text-[#C084FC]">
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

              <div className="mx-auto max-w-[820px] grid grid-cols-1 sm:grid-cols-2 gap-6">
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
                    className="group relative rounded-[20px] border border-white/[0.12] bg-[#0B0B13]/90 p-1.5 shadow-[0_24px_70px_-25px_rgba(0,0,0,0.95)] transition-all duration-300 hover:border-[#C084FC]/50"
                  >
                    <div
                      className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#C084FC]/55 to-transparent"
                      aria-hidden="true"
                    />

                    <div className="relative h-full rounded-[14px] border border-white/[0.06] bg-gradient-to-b from-[#151523] via-[#10101A] to-[#08080E] p-4 sm:p-5">
                      {member.photo && !aboutPhotoErrors[member.id] ? (
                        <div className="relative mb-4 h-72 sm:h-80 w-full overflow-hidden rounded-[10px] border border-white/[0.1] bg-[#06060A] shadow-[0_14px_36px_-18px_rgba(147,51,234,0.45)]">
                          <div
                            className="pointer-events-none absolute inset-x-6 top-0 z-10 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
                            aria-hidden="true"
                          />
                          <img
                            src={member.photo}
                            alt={member.name[language]}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setAboutPhotoErrors((prev) => ({ ...prev, [member.id]: true }))
                            }
                            className="h-full w-full object-cover object-[50%_42%] transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                          <div
                            className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#08080E]/55 to-transparent"
                            aria-hidden="true"
                          />
                        </div>
                      ) : (
                        <div className="mb-4 flex h-72 sm:h-80 w-full items-center justify-center rounded-[10px] border border-white/10 bg-[#06060A] text-[#C084FC]">
                          <User className="w-10 h-10" />
                        </div>
                      )}

                      {/* Executive Role & Identity Header */}
                      <div className="pb-3.5 border-b border-white/[0.08]">
                        <div className="flex items-center gap-2.5">
                          <BrandMark className="w-3.5 h-3.5 shrink-0" />
                          <p className="font-display text-[11px] font-semibold tracking-[0.12em] uppercase bg-gradient-to-r from-[#F5E8FF] via-[#D8B4FE] to-[#A855F7] bg-clip-text text-transparent">
                            {member.role[language]}
                          </p>
                          <span
                            className="h-px flex-1 bg-gradient-to-r from-[#A855F7]/35 to-transparent"
                            aria-hidden="true"
                          />
                        </div>
                        <h3 className="mt-1.5 font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
                          {member.name[language]}
                        </h3>
                      </div>

                      {/* Structured Executive Details */}
                      <dl className="mt-3.5 space-y-2 text-xs sm:text-sm">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="rounded-lg border border-white/[0.07] bg-[#07070D]/80 px-3 py-2">
                            <dt className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                              {STUDIO_COPY.aboutSection.labels.role[language]}
                            </dt>
                            <dd className="mt-0.5 font-display text-xs font-semibold bg-gradient-to-r from-white via-[#F3E8FF] to-[#D8B4FE] bg-clip-text text-transparent truncate">
                              {member.role[language]}
                            </dd>
                          </div>

                          <div className="rounded-lg border border-white/[0.07] bg-[#07070D]/80 px-3 py-2">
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
                          className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-[#07070D]/80 px-3 py-2 transition-colors hover:border-[#A855F7]/40 hover:bg-[#0B0B14]"
                        >
                          <dt className="inline-flex items-center gap-2.5 text-slate-300">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#A855F7]/25 bg-[#9333EA]/12 text-[#C084FC]">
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
                          className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-[#07070D]/80 px-3 py-2 transition-colors hover:border-[#A855F7]/40 hover:bg-[#0B0B14]"
                        >
                          <dt className="inline-flex items-center gap-2.5 text-slate-300 shrink-0">
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[#A855F7]/25 bg-[#9333EA]/12 text-[#C084FC]">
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
                    </div>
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
