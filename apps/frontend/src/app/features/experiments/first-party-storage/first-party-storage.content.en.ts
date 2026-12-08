import { ExperimentContent } from '../experiment.model';

export const FIRST_PARTY_STORAGE_CONTENT_EN = {
  technicalName: 'First-party cookie and local storage',
  intro: [
    'A website can ask your browser to keep a small note and to show it again on every visit.',
    'If the note holds a number that nobody else has, the site knows it is you each time you come back.',
  ],
  disclosure: [
    'Our server puts a cookie holding a random number in your browser. It lasts 60 minutes.',
    "A script on this page saves a second random number in your browser's storage for this site.",
    'Our server remembers a hash of the cookie number and counts your visits.',
  ],
  outcomes: {
    recognised: {
      headline: 'Recognised. This is visit {visits}.',
      explanation:
        'Your browser kept the numbers this site gave it and showed them again.',
    },
    'nothing-kept': {
      headline: 'Your browser kept neither the cookie nor the stored number.',
      explanation: 'Without them, this site cannot recognise you this way.',
    },
  },
  followUp:
    'Try this: close this tab, open this page again and run the experiment once more. Your dossier is gone, but the count goes on.',
  howItWorks: [
    'A cookie is a short text that a server hands to your browser together with its answer. From then on your browser attaches it to every request it sends to the same address. Our server put a random number into one, so each later request tells it which browser is asking.',
    'The second number does not travel by itself. A script on this page wrote it into the storage your browser keeps for this site, and reads it from there. A script that can read it can also send it wherever it likes.',
    'Both numbers stay when you reload the page or close the tab. Our cookie ends after 60 minutes because we chose that, and our script stops using the stored number once it is that old. A site is free to choose two years, or to renew the note on every visit.',
    'We marked this cookie so that scripts cannot read it and so that your browser sends it to this one experiment only. Few sites limit their cookies this much.',
    'On its own this lets one site recognise you on that site. The next steps show what changes when the same company is present on many sites.',
  ],
  whoUsesIt: [
    {
      statement:
        "Cookies are the standard way a site keeps you logged in or remembers your basket. The web's main developer reference describes a cookie as a small piece of data a server sends to a browser, which the browser sends back with later requests.",
      sourceIds: ['mdn-cookies'],
    },
    {
      statement:
        'A 2024 survey of the one million most visited websites found that about 39 percent of the cookies on them were set by the site itself and 61 percent by other companies.',
      sourceIds: ['almanac-2024-cookies'],
    },
    {
      statement:
        'Since 2019 Safari deletes cookies that a script wrote after seven days. Cookies set by the server, like the one in this experiment, are not covered by that limit.',
      sourceIds: ['webkit-itp-2-1'],
    },
  ],
  protection: [
    'Deleting cookies and site data in your browser settings removes both numbers. The site then sees a new visitor.',
    'A private window keeps cookies and storage only until you close it.',
    'Blocking all cookies also breaks logins and shopping baskets, which work the same way. That is why browsers do not block the cookies of the site you are visiting.',
  ],
  labels: {
    tab: 'Kept in your browser',
    serverVisits: 'Requests our server counted with this cookie',
    storageVisits: 'Runs your browser counted with this number',
    cookieLine: "The server's instruction to your browser",
    maxAge: 'Max-Age=3600: your browser deletes the cookie after 60 minutes.',
    path: 'Path: your browser sends it to this one experiment and not to the rest of the site.',
    secure: 'Secure: it travels over an encrypted connection only.',
    httpOnly: 'HttpOnly: scripts on the page cannot read it.',
    sameSite:
      'SameSite=Strict: it is not sent when another website links here.',
  },
} satisfies ExperimentContent;
