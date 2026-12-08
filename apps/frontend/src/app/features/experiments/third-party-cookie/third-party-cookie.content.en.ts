import { ExperimentContent } from '../experiment.model';

export const THIRD_PARTY_COOKIE_CONTENT_EN = {
  technicalName: 'Third-party cookie',
  intro: [
    'When the same company has a piece of its code on many websites, it gets a request from your browser on each of them.',
    'If your browser shows it the same cookie every time, the company can line up the sites you visited into one history.',
  ],
  disclosure: [
    'You leave this page for a short trip in this tab: our demo news site, then our demo shop, then back here.',
    'Both pages load our demo tracker. It tries to put a cookie holding a random number in your browser. It lasts 60 minutes.',
    "The tracker's server remembers, per page, a hash of that number and whether your browser sent it back.",
    'The address of each page carries a run number, so that this page can show your result when you return.',
    "Nothing goes to anyone outside this lab's four sites.",
  ],
  outcomes: {
    linked: {
      headline:
        'Followed. The tracker saw the same cookie on the news site and on the shop.',
      explanation: 'To the tracker, both visits belong to one person.',
    },
    'kept-apart': {
      headline:
        'Your browser gave the tracker a different cookie on each site.',
      explanation: 'The tracker cannot tell that both visits were yours.',
    },
    'not-accepted': {
      headline:
        "Your browser did not return the tracker's cookie on either site.",
      explanation:
        'Without it, the tracker cannot connect the two visits this way.',
    },
    'tracker-blocked': {
      headline: 'The tracker never loaded on either site.',
      explanation:
        'Your browser or a content blocker stopped it before it could do anything.',
    },
    unclear: {
      headline: 'The trip did not give a clear result.',
      explanation:
        'The tracker did not hear from both pages. Stay on each page for a moment and try again.',
    },
  },
  followUp:
    'Try this: take the trip again in another browser, or in a private window, and compare the results.',
  howItWorks: [
    'The news site and the shop both contain one line that loads a script from our tracker. Real sites carry such lines for advertising, statistics or share buttons.',
    "A cookie belongs to the site that set it, not to the page you are looking at. Unless your browser steps in, the tracker's cookie is therefore sent to the tracker from every page that loads it. Because you are visiting someone else's site at that moment, it is called a third-party cookie.",
    "On each page the tracker's script asked its server twice. The first answer tried to set the cookie. The second request showed whether your browser sent it back.",
    'Our server then compared what it received on the two sites. The same number on both means one shared cookie jar. Different numbers mean your browser keeps a separate jar per site. No number at all means it refused the cookie.',
    'The run number in the address only brings your result back to this page. It is not what connected the visits. It is, though, a small example of the technique in the next step.',
  ],
  whoUsesIt: [
    {
      statement:
        'A 2024 survey of the one million most visited websites found that about 61 percent of the cookies on them were set by other companies than the site itself.',
      sourceIds: ['almanac-2024-cookies'],
    },
    {
      statement:
        'Safari has blocked cookies for content from other sites by default since March 2020.',
      sourceIds: ['webkit-full-blocking'],
    },
    {
      statement:
        'Firefox on desktop has given every website its own cookie jar by default since June 2022, so a tracker gets a different cookie on each site.',
      sourceIds: ['mozilla-total-cookie-protection'],
    },
    {
      statement:
        'Google said in April 2025 that Chrome will keep offering third-party cookies as a choice in its settings and will not introduce a separate prompt. Its private mode blocks them by default.',
      sourceIds: ['chrome-cookie-choice'],
    },
  ],
  protection: [
    'Use a browser that blocks third-party cookies or keeps them apart per site by default. Safari and Firefox do.',
    'In Chrome, you can block third-party cookies in the privacy settings.',
    "A content blocker stops the tracker's script from loading in the first place.",
    'None of this helps against a tracker that does not need its own cookie. The next step shows one way.',
  ],
  labels: {
    tab: 'What the tracker received',
    newsRequests: 'Requests from the news site',
    shopRequests: 'Requests from the shop',
  },
} satisfies ExperimentContent;
