export type Language = 'en' | 'bn';

export interface ImpactPillar {
  number: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
}

export interface StudioAppEntry {
  id: string;
  name: string;
  url: string;
  category: 'website' | 'app';
  description: string;
  builtIn?: boolean;
}

export const STUDIO_COPY = {
  brandName: 'Krelqon',
  tagline: 'Enjoy with us',
  nav: {
    overview: { en: 'Studio', bn: 'স্টুডিও' },
    impact: { en: 'Impact', bn: 'অঙ্গীকার' },
    apps: { en: 'Web & Apps', bn: 'ওয়েব ও অ্যাপস' },
    contact: { en: 'Contact', bn: 'যোগাযোগ' },
    about: { en: 'About Us', bn: 'আমাদের সম্পর্কে' },
    cta: { en: 'Contact Us', bn: 'যোগাযোগ করুন' },
  },
  hero: {
    origin: {
      en: 'Bogura, Bangladesh · Global Game Studio',
      bn: 'বগুড়া, বাংলাদেশ · গ্লোবাল গেম স্টুডিও',
    },
    headline: {
      en: 'Crafting World-Class Gaming Experiences from Bangladesh to the Globe.',
      bn: 'বাংলাদেশ থেকে বিশ্বমঞ্চে: আমাদের লক্ষ্য গ্লোবাল গেমিং ইন্ডাস্ট্রিতে নেতৃত্ব দেওয়া।',
    },
    subheadline: {
      en: 'We are a passionate game development studio dedicated to creating engaging, high-quality games for players worldwide while empowering the local tech ecosystem.',
      bn: 'বিশ্বমানের গেমিং অভিজ্ঞতা তৈরির পাশাপাশি দেশের তরুণ মেধাবীদের ক্ষমতায়ন এবং ডিজিটাল অর্থনীতিতে অবদান রাখাই আমাদের মূল লক্ষ্য।',
    },
    primaryCta: {
      en: 'Our Global Impact',
      bn: 'আমাদের অঙ্গীকার দেখুন',
    },
    secondaryCta: {
      en: 'Contact Us',
      bn: 'যোগাযোগ করুন',
    },
    snapshot: [
      {
        value: 'Global',
        label: { en: 'Export-Focused Game Studio', bn: 'আন্তর্জাতিক রপ্তানিমুখী স্টুডিও' },
      },
      {
        value: 'Multi-Platform',
        label: { en: 'PC · Console · Mobile', bn: 'পিসি · কনসোল · মোবাইল' },
      },
      {
        value: '100%',
        label: { en: 'Built in Bangladesh', bn: 'বাংলাদেশে নির্মিত' },
      },
      {
        value: 'Bogura',
        label: { en: 'Creative Tech Studio', bn: 'বগুড়া স্টুডিও সদর দপ্তর' },
      },
    ],
  },
  impactSection: {
    kicker: {
      en: 'Our Global Impact & Commitment to Bangladesh',
      bn: 'দেশের উন্নয়নে আমাদের অঙ্গীকার',
    },
    heading: {
      en: 'Putting Bangladesh on the Global Game Tech Map',
      bn: 'বৈশ্বিক গেমিং মানচিত্রে বাংলাদেশের অবস্থান সুদৃঢ় করা',
    },
    intro: {
      en: "Going global isn't just about expanding our reach—it's about elevating our nation on the world tech map. By exporting world-class digital entertainment, we are:",
      bn: 'একটি গ্লোবাল গেম ডেভেলপমেন্ট কোম্পানি হিসেবে প্রতিষ্ঠিত হওয়ার মাধ্যমে আমরা বাংলাদেশের অর্থনৈতিক ও প্রযুক্তিগত উন্নয়নে সরাসরি ভূমিকা রাখতে প্রতিশ্রুতিবদ্ধ:',
    },
  },
  ctaSection: {
    kicker: {
      en: 'Contact for Job & Partnership',
      bn: 'চাকরি ও অংশীদারিত্বের জন্য যোগাযোগ',
    },
    headline: {
      en: 'Partner with us to build the next big hit.',
      bn: 'আমাদের সাথে যুক্ত হয়ে আগামীর গেমিং বিশ্ব গড়ুন।',
    },
    description: {
      en: 'Looking to join our Bogura game development team or collaborate on publishing and co-development? Reach out directly for career opportunities and strategic partnerships.',
      bn: 'আপনি যদি আমাদের বগুড়া গেম ডেভেলপমেন্ট টিমে যোগ দিতে চান কিংবা গেম পাবলিশিং ও কো-ডেভেলপমেন্ট পার্টনারশিপ নিয়ে কথা বলতে চান—আমাদের সাথে সরাসরি যোগাযোগ করুন।',
    },
    exploreImpact: {
      en: 'Our Commitment',
      bn: 'আমাদের অঙ্গীকার',
    },
    contactBtn: {
      en: 'Contact Us',
      bn: 'যোগাযোগ করুন',
    },
  },
  contactForm: {
    title: {
      en: 'Contact for Job & Partnership',
      bn: 'চাকরি ও অংশীদারিত্বের আবেদন',
    },
    nameLabel: { en: 'Full Name', bn: 'আপনার নাম' },
    namePlaceholder: { en: 'e.g., Rafiqul Islam', bn: 'যেমন: রফিকুল ইসলাম' },
    emailLabel: { en: 'Email Address', bn: 'ইমেইল ঠিকানা' },
    emailPlaceholder: { en: 'you@example.com', bn: 'you@example.com' },
    phoneLabel: { en: 'Phone / WhatsApp', bn: 'ফোন / হোয়াটসঅ্যাপ নম্বর' },
    phonePlaceholder: { en: '+880 1XXX-XXXXXX', bn: '+880 1XXX-XXXXXX' },
    topicLabel: { en: 'Inquiry Type', bn: 'যোগাযোগের বিষয়' },
    topics: [
      { value: 'job', en: 'Job & Career Application', bn: 'চাকরি ও ক্যারিয়ার আবেদন' },
      { value: 'internship', en: 'Internship & Game Dev Training', bn: 'ইন্টার্নশিপ ও প্রশিক্ষণ' },
      { value: 'partnership', en: 'Studio Partnership & Co-Development', bn: 'ব্যবসায়িক অংশীদারিত্ব ও কো-ডেভেলপমেন্ট' },
      { value: 'publishing', en: 'Game Publishing & Investment', bn: 'গেম পাবলিশিং ও বিনিয়োগ' },
    ],
    roleLabel: { en: 'Preferred Role', bn: 'পছন্দের পদ' },
    roles: [
      { value: 'game-dev', en: 'Game Developer (Unity / Unreal / C# / C++)', bn: 'গেম ডেভেলপার (ইউনিটি / আনরিয়েল)' },
      { value: '3d-artist', en: '3D Artist & Animator', bn: 'থ্রিডি আর্টিস্ট ও অ্যানিমেটর' },
      { value: 'game-designer', en: 'Game & Level Designer', bn: 'গেম ও লেভেল ডিজাইনার' },
      { value: '2d-ui', en: '2D Concept / UI-UX Artist', bn: 'টুডি কনসেপ্ট / ইউআই-ইউএক্স আর্টিস্ট' },
      { value: 'qa-audio', en: 'QA Engineer / Sound Designer', bn: 'কিউএ ইঞ্জিনিয়ার / সাউন্ড ডিজাইনার' },
    ],
    experienceLabel: { en: 'Experience Level', bn: 'অভিজ্ঞতার স্তর' },
    experienceLevels: [
      { value: 'fresher', en: 'Fresher / Student (0–1 yr)', bn: 'নবীন / শিক্ষার্থী (০–১ বছর)' },
      { value: 'mid', en: 'Mid-Level (2–4 yrs)', bn: 'মধ্যম স্তর (২–৪ বছর)' },
      { value: 'senior', en: 'Senior / Lead (5+ yrs)', bn: 'সিনিয়র / লিড (৫+ বছর)' },
    ],
    scopeLabel: { en: 'Collaboration Scope', bn: 'সহযোগিতার ধরন' },
    scopes: [
      { value: 'full-cycle', en: 'Full-Cycle Game Development', bn: 'সম্পূর্ণ গেম ডেভেলপমেন্ট' },
      { value: 'co-dev', en: 'Co-Development & Engineering Support', bn: 'কো-ডেভেলপমেন্ট ও ইঞ্জিনিয়ারিং' },
      { value: 'art-3d', en: '3D Art & Asset Production', bn: 'থ্রিডি আর্ট ও অ্যাসেট প্রোডাকশন' },
      { value: 'publishing', en: 'Publishing / Strategic Investment', bn: 'পাবলিশিং / কৌশলগত বিনিয়োগ' },
    ],
    portfolioLabel: {
      en: 'Portfolio, GitHub, LinkedIn or Website (Optional)',
      bn: 'পোর্টফোলিও, গিটহাব, লিংকডইন বা ওয়েবসাইট (ঐচ্ছিক)',
    },
    portfolioPlaceholder: {
      en: 'https://artstation.com/yourname or linkedin.com/in/...',
      bn: 'https://artstation.com/... অথবা linkedin.com/in/...',
    },
    messageLabel: { en: 'Message / Details', bn: 'বিস্তারিত বার্তা' },
    messagePlaceholder: {
      en: 'Tell us about your skills, past games, or partnership goals...',
      bn: 'আপনার দক্ষতা, পূর্বের কাজ অথবা অংশীদারিত্বের লক্ষ্য সম্পর্কে লিখুন...',
    },
    submitBtn: { en: 'Send Message', bn: 'বার্তা পাঠান' },
    submittingBtn: { en: 'Sending to Gmail...', bn: 'জিমেইলে পাঠানো হচ্ছে...' },
    directTargetNote: {
      en: 'Delivered directly to helloitshaldertechlabs@gmail.com',
      bn: 'সরাসরি helloitshaldertechlabs@gmail.com জিমেইলে পাঠানো হবে',
    },
    openGmailLabel: {
      en: 'Send via Gmail App',
      bn: 'জিমেইল অ্যাপ দিয়ে পাঠান',
    },
    successTitle: {
      en: 'Sent Directly to Studio Gmail',
      bn: 'সরাসরি স্টুডিও জিমেইলে পাঠানো হয়েছে',
    },
    successBody: {
      en: 'Your message has been delivered to helloitshaldertechlabs@gmail.com. Our Bogura team will review your submission and respond within 2 business days.',
      bn: 'আপনার বার্তাটি সরাসরি helloitshaldertechlabs@gmail.com ঠিকানায় পাঠানো হয়েছে। আমাদের বগুড়া টিম পর্যালোচনা করে ২ কর্মদিবসের মধ্যে যোগাযোগ করবে।',
    },
    sendAnother: { en: 'Send Another Message', bn: 'নতুন বার্তা পাঠান' },
  },
  aboutSection: {
    kicker: {
      en: 'About Us',
      bn: 'আমাদের সম্পর্কে',
    },
    heading: {
      en: 'Leadership & Studio Roles',
      bn: 'স্টুডিও নেতৃত্ব ও পদসমূহ',
    },
    intro: {
      en: 'Meet the founder driving Krelqon from Bogura, Bangladesh and explore all 25 open leadership, development, art, QA, and operations roles currently pending appointment.',
      bn: 'বগুড়া, বাংলাদেশ থেকে Krelqon-কে এগিয়ে নেওয়া ফাউন্ডারের সাথে পরিচিত হন এবং বর্তমানে নিয়োগ অপেক্ষমাণ ২৫টি স্টুডিও পদ দেখুন।',
    },
    rosterKicker: {
      en: 'Studio Organization · 25 Open Positions',
      bn: 'স্টুডিও অর্গানাইজেশন · ২৫টি পদ অপেক্ষমাণ',
    },
    rosterHeading: {
      en: 'Pending Executive, Creative & Engineering Roles',
      bn: 'নিয়োগ অপেক্ষমাণ পদসমূহ (Pending)',
    },
    rosterNote: {
      en: 'Pending Appointment',
      bn: 'নিয়োগ অপেক্ষমাণ',
    },
    pendingBadge: {
      en: 'Pending',
      bn: 'Pending',
    },
    applyAction: {
      en: 'Apply',
      bn: 'আবেদন করুন',
    },
    labels: {
      name: { en: 'Name', bn: 'নাম' },
      age: { en: 'Age', bn: 'বয়স' },
      role: { en: 'Role', bn: 'পদবি' },
      mobile: { en: 'Mobile Number', bn: 'মোবাইল নম্বর' },
      gmail: { en: 'Gmail', bn: 'জিমেইল' },
    },
    members: [
      {
        id: 'founder',
        role: { en: 'Founder / CEO, Krelqon', bn: 'ফাউন্ডার / সিইও, Krelqon' },
        name: { en: 'Gobinda Halder', bn: 'গোবিন্দ হালদার' },
        age: { en: '17', bn: '১৭' },
        mobile: '01343174241',
        gmail: 'gobindahaldar72@gmail.com',
        photo: '/assets/aistudio/Subtly_Glowing_Portrait_by_the_Railing_cbf2ced1.png',
      },
    ],
    pendingRoles: [
      {
        id: 'managing-director',
        title: 'Managing Director (MD)',
        department: { en: 'Executive Leadership', bn: 'এক্সিকিউটিভ লিডারশিপ' },
        topic: 'job' as const,
        roleValue: 'game-dev',
      },
      {
        id: 'creative-director',
        title: 'Creative Director',
        department: { en: 'Executive Leadership', bn: 'এক্সিকিউটিভ লিডারশিপ' },
        topic: 'job' as const,
        roleValue: 'game-designer',
      },
      {
        id: 'game-producer',
        title: 'Game Producer / Project Manager',
        department: { en: 'Production & Management', bn: 'প্রোডাকশন ও ম্যানেজমেন্ট' },
        topic: 'job' as const,
        roleValue: 'game-designer',
      },
      {
        id: 'lead-game-dev',
        title: 'Lead Game Developer',
        department: { en: 'Game Engineering', bn: 'গেম ইঞ্জিনিয়ারিং' },
        topic: 'job' as const,
        roleValue: 'game-dev',
      },
      {
        id: 'senior-game-dev',
        title: 'Senior Game Developer',
        department: { en: 'Game Engineering', bn: 'গেম ইঞ্জিনিয়ারিং' },
        topic: 'job' as const,
        roleValue: 'game-dev',
      },
      {
        id: 'game-developer',
        title: 'Game Developer / Programmer',
        department: { en: 'Game Engineering', bn: 'গেম ইঞ্জিনিয়ারিং' },
        topic: 'job' as const,
        roleValue: 'game-dev',
      },
      {
        id: 'junior-game-dev',
        title: 'Junior Game Developer',
        department: { en: 'Game Engineering', bn: 'গেম ইঞ্জিনিয়ারিং' },
        topic: 'job' as const,
        roleValue: 'game-dev',
      },
      {
        id: 'backend-multiplayer-dev',
        title: 'Backend / Multiplayer Developer',
        department: { en: 'Game Engineering', bn: 'গেম ইঞ্জিনিয়ারিং' },
        topic: 'job' as const,
        roleValue: 'game-dev',
      },
      {
        id: 'lead-game-designer',
        title: 'Lead Game Designer',
        department: { en: 'Game Design', bn: 'গেম ডিজাইন' },
        topic: 'job' as const,
        roleValue: 'game-designer',
      },
      {
        id: 'game-designer',
        title: 'Game Designer',
        department: { en: 'Game Design', bn: 'গেম ডিজাইন' },
        topic: 'job' as const,
        roleValue: 'game-designer',
      },
      {
        id: 'level-designer',
        title: 'Level Designer',
        department: { en: 'Game Design', bn: 'গেম ডিজাইন' },
        topic: 'job' as const,
        roleValue: 'game-designer',
      },
      {
        id: 'economy-designer',
        title: 'Economy / Monetization Designer',
        department: { en: 'Game Design', bn: 'গেম ডিজাইন' },
        topic: 'job' as const,
        roleValue: 'game-designer',
      },
      {
        id: 'art-director',
        title: 'Art Director',
        department: { en: 'Art & Animation', bn: 'আর্ট ও অ্যানিমেশন' },
        topic: 'job' as const,
        roleValue: '3d-artist',
      },
      {
        id: 'game-artist-2d-3d',
        title: '2D / 3D Game Artist',
        department: { en: 'Art & Animation', bn: 'আর্ট ও অ্যানিমেশন' },
        topic: 'job' as const,
        roleValue: '3d-artist',
      },
      {
        id: 'character-env-artist',
        title: 'Character / Environment Artist',
        department: { en: 'Art & Animation', bn: 'আর্ট ও অ্যানিমেশন' },
        topic: 'job' as const,
        roleValue: '3d-artist',
      },
      {
        id: 'game-animator',
        title: 'Game Animator',
        department: { en: 'Art & Animation', bn: 'আর্ট ও অ্যানিমেশন' },
        topic: 'job' as const,
        roleValue: '3d-artist',
      },
      {
        id: 'ui-ux-designer',
        title: 'UI/UX Designer',
        department: { en: 'Art & Animation', bn: 'আর্ট ও অ্যানিমেশন' },
        topic: 'job' as const,
        roleValue: '2d-ui',
      },
      {
        id: 'sound-designer',
        title: 'Sound Designer / Audio Artist',
        department: { en: 'Audio & QA', bn: 'অডিও ও কিউএ' },
        topic: 'job' as const,
        roleValue: 'qa-audio',
      },
      {
        id: 'qa-lead',
        title: 'QA Lead',
        department: { en: 'Audio & QA', bn: 'অডিও ও কিউএ' },
        topic: 'job' as const,
        roleValue: 'qa-audio',
      },
      {
        id: 'qa-tester',
        title: 'QA Tester / Game Tester',
        department: { en: 'Audio & QA', bn: 'অডিও ও কিউএ' },
        topic: 'job' as const,
        roleValue: 'qa-audio',
      },
      {
        id: 'marketing-community-mgr',
        title: 'Marketing & Community Manager',
        department: { en: 'Growth & Operations', bn: 'গ্রোথ ও অপারেশনস' },
        topic: 'job' as const,
        roleValue: '2d-ui',
      },
      {
        id: 'social-media-exec',
        title: 'Social Media Executive',
        department: { en: 'Growth & Operations', bn: 'গ্রোথ ও অপারেশনস' },
        topic: 'job' as const,
        roleValue: '2d-ui',
      },
      {
        id: 'hr-admin-exec',
        title: 'HR & Admin Executive',
        department: { en: 'Growth & Operations', bn: 'গ্রোথ ও অপারেশনস' },
        topic: 'job' as const,
        roleValue: 'game-designer',
      },
      {
        id: 'junior-exec',
        title: 'Junior Executive',
        department: { en: 'Growth & Operations', bn: 'গ্রোথ ও অপারেশনস' },
        topic: 'job' as const,
        roleValue: 'game-dev',
      },
      {
        id: 'intern',
        title: 'Intern',
        department: { en: 'Studio Academy', bn: 'স্টুডিও একাডেমি' },
        topic: 'internship' as const,
        roleValue: 'game-dev',
      },
    ],
  },
  currentAddress: {
    kicker: {
      en: 'Current Studio Address',
      bn: 'বর্তমান স্টুডিও ঠিকানা',
    },
    primaryLine: {
      en: 'CharJolagati, Mothurapur',
      bn: 'চরজলাগাতী, মথুরাপুর',
    },
    secondaryLine: {
      en: 'Dhunat, Bogura, Bangladesh',
      bn: 'ধুনট, বগুড়া, বাংলাদেশ',
    },
    full: {
      en: 'CharJolagati, Mothurapur, Dhunat, Bogura, Bangladesh',
      bn: 'চরজলাগাতী, মথুরাপুর, ধুনট, বগুড়া, বাংলাদেশ',
    },
    subline: {
      en: 'Krelqon Headquarters',
      bn: 'Krelqon সদর দপ্তর',
    },
    directLabel: {
      en: 'Direct Studio Desk',
      bn: 'সরাসরি স্টুডিও ডেস্ক',
    },
    copyLabel: {
      en: 'Copy Full Address',
      bn: 'ঠিকানা কপি করুন',
    },
    copiedLabel: {
      en: 'Address Copied',
      bn: 'ঠিকানা কপি হয়েছে',
    },
    segments: [
      {
        label: { en: 'Village', bn: 'গ্রাম' },
        value: { en: 'CharJolagati', bn: 'চরজলাগাতী' },
      },
      {
        label: { en: 'Union', bn: 'ইউনিয়ন' },
        value: { en: 'Mothurapur', bn: 'মথুরাপুর' },
      },
      {
        label: { en: 'Upazila', bn: 'উপজেলা' },
        value: { en: 'Dhunat', bn: 'ধুনট' },
      },
      {
        label: { en: 'District', bn: 'জেলা' },
        value: { en: 'Bogura', bn: 'বগুড়া' },
      },
      {
        label: { en: 'Country', bn: 'দেশ' },
        value: { en: 'Bangladesh', bn: 'বাংলাদেশ' },
      },
    ],
  },
};

export const IMPACT_PILLARS: ImpactPillar[] = [
  {
    number: '01',
    title: {
      en: 'Driving Digital Exports',
      bn: 'বৈদেশিক মুদ্রা অর্জন',
    },
    description: {
      en: "Contributing to Bangladesh's foreign remittance and IT export growth by shipping commercial interactive entertainment directly to international storefronts.",
      bn: 'আন্তর্জাতিক বাজারে গেম রপ্তানির মাধ্যমে দেশের রেমিট্যান্স ও আইটি খাতের আয় বৃদ্ধিতে সরাসরি ভূমিকা রাখা।',
    },
  },
  {
    number: '02',
    title: {
      en: 'Empowering Local Talent',
      bn: 'কর্মসংস্থান ও মেধার মূল্যায়ন',
    },
    description: {
      en: 'Creating high-value career opportunities for Bangladeshi developers, 3D artists, and designers, reducing brain drain and retaining senior creative leadership locally.',
      bn: 'দেশের মেধাবী গেম ডেভেলপার, থ্রিডি আর্টিস্ট ও ডিজাইনারদের জন্য দেশেই আন্তর্জাতিক মানের ক্যারিয়ার গড়ার সুযোগ তৈরি।',
    },
  },
  {
    number: '03',
    title: {
      en: 'Building a Sustainable Ecosystem',
      bn: 'বিশ্বমঞ্চে বাংলাদেশের ব্র্যান্ডিং',
    },
    description: {
      en: 'Inspiring the next generation of game creators through open technical mentorship and putting Bangladesh on the map as a hub for creative technology.',
      bn: 'সৃজনশীল ও প্রযুক্তিনির্ভর দেশ হিসেবে বাংলাদেশকে গ্লোবাল গেমিং মানচিত্রে প্রতিষ্ঠিত করা ও নতুন প্রজন্মকে অনুপ্রাণিত করা।',
    },
  },
];

export const APPS_COPY = {
  kicker: {
    en: 'Studio Websites & Apps Hub',
    bn: 'স্টুডিও ওয়েবসাইট ও অ্যাপস হাব',
  },
  heading: {
    en: 'Our Websites & Interactive Apps',
    bn: 'আমাদের ওয়েবসাইট ও অ্যাপসসমূহ',
  },
  intro: {
    en: 'Access every official Krelqon website and application from one place. Open any platform directly with a single click.',
    bn: 'Krelqon-এর সব ওয়েবসাইট এবং অ্যাপসের লিংক এক জায়গায়। এখান থেকে যেকোনো ওয়েব বা অ্যাপ সরাসরি লিংক ওপেন করে ব্যবহার করুন।',
  },
  filters: {
    all: { en: 'All', bn: 'সবগুলো' },
    website: { en: 'Websites', bn: 'ওয়েবসাইট' },
    app: { en: 'Apps', bn: 'অ্যাপস' },
  },
  categoryLabels: {
    website: { en: 'Official Website', bn: 'ওয়েবসাইট' },
    app: { en: 'Interactive App', bn: 'অ্যাপ' },
  },
  addBtn: {
    en: 'Add Website / App',
    bn: 'নতুন লিংক যোগ করুন',
  },
  closeAddBtn: {
    en: 'Close Form',
    bn: 'বন্ধ করুন',
  },
  formTitle: {
    en: 'Add a Website or App Link',
    bn: 'নতুন ওয়েবসাইট বা অ্যাপের লিংক যুক্ত করুন',
  },
  nameLabel: {
    en: 'Website / App Name',
    bn: 'ওয়েবসাইট বা অ্যাপের নাম',
  },
  namePlaceholder: {
    en: 'e.g., Krelqon Web Portal',
    bn: 'যেমন: Krelqon ওয়েব পোর্টাল',
  },
  categoryLabel: {
    en: 'Type',
    bn: 'ধরন',
  },
  urlLabel: {
    en: 'Website or App URL',
    bn: 'ওয়েবসাইট বা অ্যাপ লিংক (URL)',
  },
  urlPlaceholder: {
    en: 'https://example.com',
    bn: 'https://example.com',
  },
  descLabel: {
    en: 'Short Description (Optional)',
    bn: 'সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)',
  },
  descPlaceholder: {
    en: 'What visitors can do or use on this website or app...',
    bn: 'এই ওয়েবসাইট বা অ্যাপে কী কী ব্যবহার করা যাবে তা লিখুন...',
  },
  saveBtn: {
    en: 'Save to Hub',
    bn: 'হাবে সেভ করুন',
  },
  savingBtn: {
    en: 'Saving...',
    bn: 'সেভ হচ্ছে...',
  },
  openBtn: {
    en: 'Open Link',
    bn: 'ওপেন করুন',
  },
  copyBtn: {
    en: 'Copy Link',
    bn: 'লিংক কপি',
  },
  copiedBtn: {
    en: 'Copied',
    bn: 'কপি হয়েছে',
  },
  removeBtn: {
    en: 'Remove',
    bn: 'মুছুন',
  },
  emptyFiltered: {
    en: 'No links in this category yet. Click "Add Website / App" above to publish your link here.',
    bn: 'এই ক্যাটাগরিতে এখনো কোনো লিংক যোগ করা হয়নি। উপরের "নতুন লিংক যোগ করুন" বাটনে ক্লিক করে লিংক যুক্ত করুন।',
  },
};

export const DEFAULT_STUDIO_APPS: StudioAppEntry[] = [
  {
    id: 'study-tracker',
    name: 'Study tracker',
    url: 'https://study-tracker-git-main-halder-techlabs.vercel.app/',
    category: 'website',
    description:
      'Interactive study progress, routine, and focus tracker website by Krelqon — open link to start using it.',
    builtIn: true,
  },
];

