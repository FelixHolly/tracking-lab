import { UiText } from './ui-text.model';

export const UI_TEXT_EN = {
  skipToContent: 'Skip to content',
  languageSwitch: 'Language',
  languageNames: { en: 'English', de: 'Deutsch' },
  dossierLink: 'Your dossier',
  run: 'Run this on my browser',
  checkAgain: 'Check again',
  disclosureHeading: 'If you press the button',
  staysOnSite: 'Nothing leaves this site.',
  serverKeeps: 'Our server keeps it for at most 60 minutes.',
  needsJavaScript:
    'The experiments need JavaScript. Everything else on this page works without it.',
  failed:
    'That did not work. Our server could not be reached. Nothing was recorded. You can try again.',
  outcome: {
    exposed: 'Worked on your browser',
    protected: 'Stopped by your browser',
    inconclusive: 'No clear result',
    failed: 'Did not run',
  },
  howItWorks: 'How it works, with the code',
  whoUsesIt: 'Who uses this',
  protection: 'How to protect yourself',
  codeBrowser: 'Runs in your browser',
  codeServer: 'Runs on our server',
  stepOf: 'Step {n} of 8',
  inPreparation: 'In preparation',
  next: 'Next: {title}',
  act: {
    'every-site': 'What every site sees',
    'who-else': 'Who else is watching',
    'not-enough': 'Why deleting cookies is not enough',
  },
  technique: {
    'request-data': 'What you send before anything happens',
    'first-party-storage': 'A number with your name on it',
    'tracking-pixel': 'One invisible image',
    'third-party-cookie': 'Followed from site to site',
    'link-decoration': 'The same trip without that cookie',
    etag: 'An identifier without a cookie',
    'cookie-respawning': 'The cookie that comes back',
    'canvas-fingerprint': 'Nothing stored at all',
  },
  notFound: {
    title: 'This page does not exist',
    home: 'Back to the start',
  },
  home: {
    headline: 'Watch web tracking happen to your own browser',
    lead: 'Websites recognise you in more ways than cookies. Here you run the techniques on yourself, one at a time, and see what each one learns.',
    run: 'Show me what this site can see',
    toLab: 'Continue with the guided lab',
  },
  lab: {
    title: 'The lab',
    lead: 'Eight experiments in three parts. Run them in order or pick the one you are curious about.',
  },
  dossier: {
    title: 'Your dossier',
    subtitle:
      'What a tracker could know about you after {done} of 8 experiments',
    empty: 'Nothing yet. Run the first experiment.',
    location: 'Where you are',
    device: 'What you use',
    identifier: 'How you are recognised',
    journey: 'Where you have been',
    defence: 'What your browser stopped',
    note: 'Kept in this tab only. Our server holds hashes for up to 60 minutes.',
  },
  facts: {
    'ip-address': 'IP address',
    'ip-location': 'Approximate location',
    network: 'Network operator',
    browser: 'Browser',
    system: 'System',
    languages: 'Languages',
    'came-from': 'Came from',
    'cache-identifier': 'Cache number',
    'cache-not-reused': 'Cache copy not reused',
  },
  forget: {
    button: 'Forget everything now',
    done: 'Everything is forgotten.',
    partial:
      'Removed from this browser. Our server could not be reached, so its records expire on their own within 60 minutes.',
  },
} satisfies UiText;
