/**
 * ============================================================================
 * NIVII WEBSITE CONFIGURATION
 * ----------------------------------------------------------------------------
 * Edit your personal details, social links, download artifact URLs, pricing
 * preferences, or remove optional sections right here.
 * ============================================================================
 */

export type RoutePath = '/' | '/method' | '/pricing' | '/about' | '/features' | '/privacy' | '/terms';

export const GITHUB_OWNER = 'abhilash007-gpu';
export const GITHUB_REPO = 'nivii';
export const RELEASE_TAG = 'v1.0.0';
export const REPO_URL = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}`;
export const RELEASES_BASE_URL = `${REPO_URL}/releases/download/${RELEASE_TAG}`;
export const WEB_APP_URL = './app/';

export interface DownloadTarget {
  id: 'windows' | 'mac' | 'android' | 'ios' | 'web';
  label: string;
  headline: string;
  subtitle: string;
  fileName: string;
  directUrl: string;
  fallbackPageUrl: string;
  requirements: string;
  available: boolean;
}

export const DOWNLOAD_TARGETS: Record<'windows' | 'mac' | 'android' | 'ios', DownloadTarget> = {
  windows: {
    id: 'windows',
    label: 'Windows',
    headline: 'Nivii for Windows',
    subtitle: 'Full desktop planner with Kanban board, Brain Dump, Timebox & floating timer.',
    fileName: 'Nivii-Desktop-Setup-1.0.0.exe',
    directUrl: `${RELEASES_BASE_URL}/Nivii-Desktop-Setup-1.0.0.exe`,
    fallbackPageUrl: `${REPO_URL}/releases/tag/${RELEASE_TAG}`,
    requirements: 'Windows 10 / 11 (64-bit) · Local-first storage',
    available: true,
  },
  mac: {
    id: 'mac',
    label: 'macOS',
    headline: 'Nivii for Mac',
    subtitle: 'Native Universal desktop app for Apple Silicon & Intel Macs with full offline workspace.',
    fileName: 'Nivii-Desktop-Mac-1.0.0.dmg',
    directUrl: `${RELEASES_BASE_URL}/Nivii-Desktop-Mac-1.0.0.dmg`,
    fallbackPageUrl: `${REPO_URL}/releases/tag/${RELEASE_TAG}`,
    requirements: 'macOS 12+ (Apple Silicon M1–M4 & Intel) · Universal DMG',
    available: true,
  },
  android: {
    id: 'android',
    label: 'Android APK',
    headline: 'Nivii for Android',
    subtitle: 'Native Kotlin + Jetpack Compose mobile app with floating bottom pill & Pomodoro timer.',
    fileName: 'Nivii-Android-1.0.0.apk',
    directUrl: `${RELEASES_BASE_URL}/Nivii-Android-1.0.0.apk`,
    fallbackPageUrl: `${REPO_URL}/releases/tag/${RELEASE_TAG}`,
    requirements: 'Android 8.0+ (API 26+) · Offline-ready APK',
    available: true,
  },
  ios: {
    id: 'ios',
    label: 'iPhone & iPad',
    headline: 'Nivii for iOS',
    subtitle: 'Native iPhone & iPad planner with Today widgets, Timebox & live Focus Timer.',
    fileName: '',
    directUrl: '',
    fallbackPageUrl: `${REPO_URL}`,
    requirements: 'iOS & iPadOS · Currently in development',
    available: false,
  },
};

export function detectPreferredPlatform(userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : ''): 'windows' | 'mac' | 'android' | 'ios' {
  if (/android/i.test(userAgent)) {
    return 'android';
  }
  if (/iphone|ipad|ipod/i.test(userAgent)) {
    return 'ios';
  }
  if (/macintosh|mac os x/i.test(userAgent)) {
    return 'mac';
  }
  return 'windows';
}

export function triggerDirectDownload(target: DownloadTarget): void {
  if (typeof document === 'undefined' || !target.available || !target.directUrl) return;
  const link = document.createElement('a');
  link.href = target.directUrl;
  link.download = target.fileName;
  link.rel = 'noopener noreferrer';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// === CREATOR INFO (EDIT OR REMOVE EXTRAS LATER) ===
export const CREATOR_INFO = {
  firstName: 'Abhilash',
  fullName: 'Abhilash Panchal',
  role: 'Creator of Nivii',
  shortBio: [
    'I built Nivii because I needed a calm, local-first system to organize my day. I juggle coding, classes, and side projects, and tasks kept slipping my mind.',
    'Nivii gave me one private place to offload everything into a Brain Dump and plan what actually fits today. It feels like a second brain.',
    'My hope is that it brings the same clarity to your day without clutter or subscriptions.',
  ],
  email: 'hello@nivii.app', // <-- Replace with your real support email when ready
  socialHandle: '@abhilash007-gpu',
  githubUrl: REPO_URL,
  showExtraBuildInPublicCards: true, // Set to false to remove placeholder social cards
  showCompanionAppSlots: true, // Set to false to hide extra app links in About/Home
  companionApps: [
    { name: 'Nivii Desktop', desc: 'Electron + React Kanban & timeboxing planner', url: REPO_URL, accent: '#640ff5' },
    { name: 'Nivii Android', desc: 'Native Kotlin + Jetpack Compose companion app', url: `${REPO_URL}/tree/main/android`, accent: '#0a84ff' },
    { name: 'Your Next App', desc: 'Placeholder slot — edit or remove in siteConfig.ts', url: '#about', accent: '#f2994a' },
  ],
};

// === PRICING CONFIG (CUSTOMIZE OR KEEP 100% FREE LOCAL-FIRST) ===
export const PRICING_CONFIG = {
  showOptionalPaidTiers: true, // Toggle false if you only want to show the Free Local-First card
  heroTitle: 'Simple pricing that respects your wallet',
  heroSubtitle: 'Nivii is free & local-first on desktop and Android. Optional cloud tiers below are placeholders you can customize anytime.',
};

// === POWER FEATURES GRID ===
export interface FeatureShowcaseItem {
  id: string;
  title: string;
  description: string;
  badge?: string;
}

export const POWER_FEATURES: FeatureShowcaseItem[] = [
  { id: 'analytics', title: 'Analytics', description: 'Track completed tasks and compare planned estimates against actual focused minutes.', badge: 'Built-in' },
  { id: 'recurring', title: 'Recurring tasks', description: 'Repeat daily, every weekday, weekly, or monthly with skip-one-occurrence support.', badge: 'RRULE' },
  { id: 'labels', title: 'Labels & filters', description: 'Color-code Work, Health, Personal, and Admin tasks and filter the board in one click.' },
  { id: 'shortcuts', title: 'Keyboard shortcuts', description: 'Fast capture, quick switch views, toggle sidebars, and start timers right from your keyboard.' },
  { id: 'pomodoro', title: 'Pomodoro timer', description: 'Built-in focus intervals and breaks in both desktop floating widget and Android pill.' },
  { id: 'shutdown', title: 'Daily planning & shutdown', description: 'Guided morning goal selection and evening reflection with automatic overdue rollover.' },
  { id: 'subtasks', title: 'Subtasks', description: 'Break big milestones into checkable nested steps inside every task card.' },
  { id: 'templates', title: 'Task templates', description: 'Save recurring checklists once and instantiate them onto Today in a single tap.' },
  { id: 'lists', title: 'Lists', description: 'Switch between Brain Dump, custom backlog lists, Due Dates, and Templates cleanly.' },
];

export const EXTRA_FEATURE_PILLS = [
  'Due dates',
  'Focus mode',
  'Quick capture NLP',
  'Floating timer window',
  'System dark theme',
  'JSON backup & restore',
  'Instant search',
  'Offline-first privacy',
];

// === AUDIENCE TABS ===
export interface AudienceTabItem {
  id: string;
  emoji: string;
  label: string;
  eyebrow: string;
  headline: string;
  summary: string;
  steps: string[];
  previewTasks: { title: string; time: string; duration: string; tag: string; color: string }[];
}

export const AUDIENCE_TABS: AudienceTabItem[] = [
  {
    id: 'professionals',
    emoji: '💼',
    label: 'Professionals',
    eyebrow: 'For professionals',
    headline: 'Deep work, projects, and meetings on one calm timeline',
    summary: 'Your calendar sits right beside your task board, so high-leverage work gets real blocks on the clock.',
    steps: [
      'All week: drop asks, ideas, and follow-ups straight into Brain Dump',
      'Each morning: pull only what fits realistic hours into Today & timebox around meetings',
      'End of day: reflect in Daily Shutdown and let unfinished tasks roll over automatically',
    ],
    previewTasks: [
      { title: 'Write release announcement & notes', time: '9:30am', duration: '1:30', tag: 'Deep Work', color: '#640ff5' },
      { title: 'Review architecture PR #42', time: '2:00pm', duration: '1:00', tag: 'Work', color: '#2459d6' },
      { title: 'Inbox zero & vendor follow-ups', time: '4:30pm', duration: '0:30', tag: 'Admin', color: '#f2994a' },
    ],
  },
  {
    id: 'students',
    emoji: '🎒',
    label: 'Students',
    eyebrow: 'For students',
    headline: 'Lectures, assignments, and exam blocks without burnout',
    summary: 'Keep every reading and problem set out of your head and schedule focused Pomodoro sprints around classes.',
    steps: [
      'Dump syllabus deadlines into lists with due dates as soon as classes start',
      'Use estimates (`=45m`) and Today Focus mode before exams',
      'Track actual study time per subject with built-in Pomodoro sessions',
    ],
    previewTasks: [
      { title: 'Algorithms problem set #4', time: '10:00am', duration: '1:30', tag: 'CS301', color: '#640ff5' },
      { title: 'Summarize lab notes & diagrams', time: '3:00pm', duration: '0:45', tag: 'Lab', color: '#2aa876' },
      { title: 'Evening spaced-repetition review', time: '7:30pm', duration: '0:30', tag: 'Study', color: '#0a84ff' },
    ],
  },
  {
    id: 'parents',
    emoji: '🏡',
    label: 'Parents',
    eyebrow: 'For busy households',
    headline: 'Errands, family schedules, and personal goals in one calm place',
    summary: 'No cluttered enterprise workflows—just quick capture from your Android phone and clear daily planning.',
    steps: [
      'Capture groceries, appointments, and school reminders in seconds on mobile',
      'Separate work hours from family time on your Timebox grid',
      'Save weekly routines as reusable task templates',
    ],
    previewTasks: [
      { title: 'Book pediatrician checkup', time: '9:00am', duration: '0:15', tag: 'Family', color: '#e2557b' },
      { title: 'Grocery pickup & meal prep', time: '5:15pm', duration: '0:45', tag: 'Home', color: '#2aa876' },
      { title: 'Evening read before bed', time: '8:30pm', duration: '0:30', tag: 'Personal', color: '#f2994a' },
    ],
  },
  {
    id: 'teachers',
    emoji: '🍎',
    label: 'Teachers',
    eyebrow: 'For educators',
    headline: 'Lesson plans, grading windows, and prep periods structured cleanly',
    summary: 'Protect your evenings by giving grading and lesson prep bounded blocks alongside class periods.',
    steps: [
      'Keep unit prep ideas inside Brain Dump lists by class',
      'Drop grading tasks into open 30-minute prep blocks',
      'Automate recurring weekly syllabus reviews',
    ],
    previewTasks: [
      { title: 'Finalize Tuesday slide deck', time: '8:00am', duration: '0:45', tag: 'Prep', color: '#640ff5' },
      { title: 'Grade Period 3 essays', time: '1:15pm', duration: '1:00', tag: 'Grading', color: '#f2994a' },
      { title: 'Lab equipment check', time: '3:30pm', duration: '0:20', tag: 'Lab', color: '#2aa876' },
    ],
  },
  {
    id: 'builders',
    emoji: '⚡',
    label: 'Builders',
    eyebrow: 'For indie makers',
    headline: 'Ship desktop, mobile, and side projects without losing focus',
    summary: 'Switch effortlessly between coding sprints on Windows and checking your day from Nivii on Android.',
    steps: [
      'Park feature ideas in Backlog while shipping today’s sprint',
      'Timebox focused coding blocks and run the floating Pomodoro widget',
      'Export/import clean JSON backups anytime with zero lock-in',
    ],
    previewTasks: [
      { title: 'Ship Android release APK v1.0.0', time: '10:00am', duration: '2:00', tag: 'Shipping', color: '#640ff5' },
      { title: 'Write release changelog & site copy', time: '1:30pm', duration: '0:45', tag: 'Launch', color: '#2459d6' },
      { title: 'Review community feedback', time: '4:00pm', duration: '0:30', tag: 'Ops', color: '#2aa876' },
    ],
  },
];

// === TESTIMONIALS (EDITABLE PLACEHOLDERS) ===
export interface TestimonialItem {
  quoteBefore: string;
  highlight: string;
  quoteAfter: string;
  author: string;
  role: string;
  initials: string;
  color: string;
}

export const TESTIMONIALS_ROW_1: TestimonialItem[] = [
  {
    quoteBefore: 'I wake up each morning able to be present because what needs to be done is ',
    highlight: 'in Nivii, not spinning in my head',
    quoteAfter: '.',
    author: 'Maya R.',
    role: 'Morning planner',
    initials: 'MR',
    color: '#640ff5',
  },
  {
    quoteBefore: 'The game changer for me was ',
    highlight: 'the Brain Dump sidebar',
    quoteAfter: ' right next to today’s board!',
    author: 'Rohan S.',
    role: 'Visual thinker',
    initials: 'RS',
    color: '#0a84ff',
  },
  {
    quoteBefore: 'It has ',
    highlight: 'every feature I need, and zero bloat',
    quoteAfter: ' getting in my way.',
    author: 'Kiran P.',
    role: 'Software engineer',
    initials: 'KP',
    color: '#2aa876',
  },
  {
    quoteBefore: 'Being able to schedule a task straight onto the ',
    highlight: 'hourly timebox timeline',
    quoteAfter: ' makes estimates honest.',
    author: 'Elena W.',
    role: 'Product designer',
    initials: 'EW',
    color: '#e2557b',
  },
];

export const TESTIMONIALS_ROW_2: TestimonialItem[] = [
  {
    quoteBefore: 'Having my tasks stored locally on Windows and Android means ',
    highlight: 'instant speed and total privacy',
    quoteAfter: '.',
    author: 'Arjun T.',
    role: 'Indie developer',
    initials: 'AT',
    color: '#f2994a',
  },
  {
    quoteBefore: 'Quick Capture (`tomorrow 3pm =45m`) lets me log tasks in seconds ',
    highlight: 'without breaking focus',
    quoteAfter: '.',
    author: 'Claire D.',
    role: 'Grad researcher',
    initials: 'CD',
    color: '#640ff5',
  },
  {
    quoteBefore: 'The built-in Pomodoro bar and Daily Shutdown keep my evenings ',
    highlight: 'calm and guilt-free',
    quoteAfter: '.',
    author: 'Samir K.',
    role: 'Founder',
    initials: 'SK',
    color: '#2459d6',
  },
  {
    quoteBefore: 'So ',
    highlight: 'clean, fast, and smooth',
    quoteAfter: ' across desktop and Android!',
    author: 'Neha M.',
    role: 'Daily planner user',
    initials: 'NM',
    color: '#2aa876',
  },
];
