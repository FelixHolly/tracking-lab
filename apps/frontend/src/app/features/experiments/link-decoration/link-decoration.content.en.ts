import { ExperimentContent } from '../experiment.model';

export const LINK_DECORATION_CONTENT_EN = {
  technicalName: 'Link decoration',
  intro: [
    'A tracker that is not allowed a cookie of its own can still hand a number from one site to the next.',
    'It writes the number into the link you click, and reads it from the address when you arrive.',
  ],
  disclosure: [
    'You take the same short trip in this tab: our demo news site, then our demo shop, then back here.',
    "On the news site, the tracker's script saves a random number in a cookie that belongs to the news site. It lasts 60 minutes. If the number is removed from the link on the way, the script does the same on the shop.",
    'The script adds that number to the link to the shop. On the shop it reads the number from the address.',
    "The tracker's server remembers a hash of the number from each site.",
    'The address of each page carries a run number, so that this page can show your result when you return.',
    "Nothing goes to anyone outside this lab's four sites.",
  ],
  outcomes: {
    'linked-both': {
      headline: 'Followed. Both numbers in the link reached the shop.',
      explanation:
        'The tracker connected your two visits without a cookie of its own.',
    },
    'linked-unknown-only': {
      headline:
        'Followed. Your browser removed the well-known number, but the unknown one got through.',
      explanation:
        'Lists of known names cannot catch a name nobody has seen before.',
    },
    'linked-known-only': {
      headline:
        'Followed. One of the two numbers in the link reached the shop.',
      explanation: 'One is enough for the tracker to connect your two visits.',
    },
    stripped: {
      headline: 'Neither number in the link reached the shop.',
      explanation: 'Your browser or an extension removed them on the way.',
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
    'Try this: on the news site, look at the address of the link before you click it. In the shop, look at the address bar.',
  howItWorks: [
    "The tracker's script runs inside the news site's page. There it may do what the news site itself may do, including setting a cookie that belongs to the news site. To your browser it looks like a cookie of the site you are visiting.",
    'The script then changes every link that leads to another site and appends its number to the address. You have seen such additions: long codes after a question mark, with names like fbclid or gclid.',
    "In the shop, the same script reads the number from the address and reports it to the tracker. The tracker now knows that the visitor on the news site and the visitor in the shop are the same person. No cookie of the tracker's own domain was involved.",
    'We added the number twice: once under a name that blocklists know, fbclid, and once under a name we made up, visit_ref. Browsers that clean links work from lists of known names, so a new name passes.',
    'The run number that brought you back here is the same technique, put to an honest use.',
  ],
  whoUsesIt: [
    {
      statement:
        'Researchers who measured this in 2022 found identifiers being handed from site to site in more than eight percent of the navigations they recorded.',
      sourceIds: ['uid-smuggling-2022'],
    },
    {
      statement:
        'Since 2019 Safari limits cookies to one day when they are written by a script on a page that a known tracker sent you to through a decorated link.',
      sourceIds: ['webkit-itp-2-2'],
    },
    {
      statement:
        'Since version 102, released in June 2022, Firefox removes known tracking parameters from addresses when its tracking protection is set to strict.',
      sourceIds: ['firefox-102'],
    },
    {
      statement:
        'Since version 17, Safari removes a set of known tracking parameters from addresses in private windows. For normal windows the protection can be switched on in the settings.',
      sourceIds: ['webkit-private-browsing-2'],
    },
  ],
  protection: [
    'Browsers that clean links do so mostly in private windows or in a strict setting. Check which setting yours uses.',
    "A content blocker that keeps the tracker's script from loading stops the technique at its source, on both sites.",
    'You can delete everything after the question mark from an address before you share or open it. Most pages work without it.',
    'No list protects against a name it does not know. That limit is what this experiment shows.',
  ],
  labels: {
    tab: "In the shop's address",
    arrived: 'arrived',
    removed: 'did not arrive',
  },
} satisfies ExperimentContent;
