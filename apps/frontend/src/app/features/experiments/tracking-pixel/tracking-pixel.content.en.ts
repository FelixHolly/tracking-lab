import { ExperimentContent } from '../experiment.model';

export const TRACKING_PIXEL_CONTENT_EN = {
  technicalName: 'Tracking pixel',
  intro: [
    'A page can load pieces from other sites, and each of those sites learns that you opened the page.',
    'The smallest such piece is an image of a single transparent dot, placed there only so that your browser asks for it.',
  ],
  disclosure: [
    'This page loads an invisible image from our demo tracker, a second site that belongs to this lab. It does so twice.',
    "The tracker's server notes which site asked, when, and hashes of your IP address and browser name.",
    'The tracker tries to put a cookie holding a random number in your browser. It lasts 60 minutes.',
    "Nothing goes to anyone outside this lab's four sites.",
  ],
  outcomes: {
    'seen-with-cookie': {
      headline: 'The tracker saw you here, and its cookie came back.',
      explanation:
        'One invisible image was enough to tell a second site that you were on this page.',
    },
    'seen-without-cookie': {
      headline:
        'The tracker saw you here, but your browser did not return its cookie.',
      explanation:
        'It still learned which site you were on, when, and your address and browser.',
    },
    blocked: {
      headline: 'The image never reached the tracker.',
      explanation: 'Your browser or a content blocker stopped the request.',
    },
    'not-attributed': {
      headline:
        'The image loaded, but the tracker could not tell where the request came from.',
      explanation:
        'Your browser hid the page it was on, so the tracker recorded nothing.',
    },
  },
  followUp:
    'Try this: open the network panel of your browser, check again and look for the two requests to the tracker. Nothing on the page shows them.',
  howItWorks: [
    'When a page contains an image from another site, your browser fetches it from there without asking you. That request is an ordinary request like the one in step 1, so the other site receives your IP address and your browser description.',
    'Your browser also tells the other site where the request comes from. Today browsers shorten this to the name of the site by default. Until a few years ago it was the full address of the page you were reading.',
    'With its answer the other site can hand over a cookie of its own. If your browser keeps it, the same number comes along with every later request to that site, from whatever page it is sent.',
    'We asked twice on purpose. A server only knows that a cookie was kept when a later request brings it back.',
    'The same trick works in email. A message that contains such an image tells the sender that it was opened, when, and from which address.',
    'Our tracker kept only hashes of your address and browser. To show you the result, our server compared them with the request this page just sent.',
  ],
  whoUsesIt: [
    {
      statement:
        'Meta describes its pixel as a piece of code that lets the owner of a website track what visitors do on it.',
      sourceIds: ['meta-pixel'],
    },
    {
      statement:
        'A 2024 survey found at least one tracker on 95 percent of the websites it measured on desktop and on 94 percent on mobile.',
      sourceIds: ['almanac-2024-privacy'],
    },
    {
      statement:
        "In a study of 12,618 emails from 902 senders, 85 percent contained content loaded from third parties, and about 30 percent passed the recipient's email address on to such a party when opened.",
      sourceIds: ['englehardt-2018'],
    },
    {
      statement:
        'Since version 85, Chrome by default sends only the name of the site, and no longer the full page address, along with requests to other sites.',
      sourceIds: ['chrome-referrer-default'],
    },
  ],
  protection: [
    'A content blocker stops requests to known tracking sites before they are sent. The tracker then learns nothing at all.',
    'Browsers that refuse cookies from other sites keep the tracker from recognising you later. It still sees each single request.',
    'In email, switch off the automatic loading of remote images, or use a mail service that fetches images on your behalf.',
  ],
  labels: {
    tab: "The tracker's note",
    site: 'Site you were on',
    'site-lab': 'this lab',
    time: 'When',
    requests: 'Requests the tracker counted',
    sameAddress: 'Same IP address as you sent us',
    sameBrowser: 'Same browser description',
    cookieReturned: 'Its cookie came back',
    yes: 'yes',
    no: 'no',
    hashes:
      'The tracker kept hashes only, so we can confirm the address and the browser but cannot print what it saw.',
  },
} satisfies ExperimentContent;
