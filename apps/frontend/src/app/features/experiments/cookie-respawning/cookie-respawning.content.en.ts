import { ExperimentContent } from '../experiment.model';

export const COOKIE_RESPAWNING_CONTENT_EN = {
  technicalName: 'Cookie respawning',
  intro: [
    'Deleting a cookie only helps if the site kept its number nowhere else.',
    'Here a script keeps two copies, and you watch the deleted cookie come back.',
  ],
  disclosure: [
    'A script on this page puts a random number in a cookie and copies it to two other places in your browser: the storage and a database for this site.',
    'The cookie lasts 60 minutes. Your browser sends it with every request to this site, and our server ignores it.',
    'Our server stores nothing for this experiment.',
  ],
  outcomes: {
    stored: {
      headline: 'A number is now kept in {places} places in your browser.',
      explanation:
        'One is the cookie. The others are copies outside the cookie jar. Delete the cookie, then visit again.',
    },
    'still-there': {
      headline: 'The cookie is still there, so nothing had to come back.',
      explanation: 'Delete the cookie with the button below, then visit again.',
    },
    'cookie-deleted': {
      headline: 'The cookie is gone. The copies are not.',
      explanation:
        'If the cookie were all this site had, you would now look like a new visitor. Visit again.',
    },
    'nothing-left': {
      headline: 'The cookie is gone, and no copy of the number is left.',
      explanation: 'The next visit starts with a new number.',
    },
    respawned: {
      headline: 'The cookie is back, with the same number.',
      explanation:
        'The script found no cookie, read the number from {store} and wrote the cookie again. Deleting it changed nothing.',
    },
    'every-copy-gone': {
      headline: 'Every copy was gone. The old number did not come back.',
      explanation:
        "The script had nothing to restore it from and gave you a new number, as it would a new visitor. Removing all of a site's data is what stops this technique.",
    },
    'no-copies-kept': {
      headline: 'Your browser kept the cookie but none of the copies.',
      explanation: 'A deleted cookie would stay deleted here.',
    },
    'nothing-kept': {
      headline: 'Your browser kept neither the cookie nor the copies.',
      explanation: 'Without them there is nothing to bring back.',
    },
    'cookie-refused': {
      headline: 'Your browser did not keep the cookie.',
      explanation:
        'There is nothing to delete and bring back, so this experiment cannot show its effect here.',
    },
  },
  followUp:
    "Try this: delete only the cookies of this site in your browser's settings and visit again. Then remove all of the site's data and visit once more.",
  howItWorks: [
    'A cookie is only one of several places where a page can keep a few characters in your browser. This script writes the same random number into three of them: a cookie, the storage for this site, and a small database for this site.',
    'On every visit it looks for the cookie first. If the cookie is missing but a copy is still there, it writes the cookie again with the number from the copy. To the site you are the same visitor as before.',
    'The button on this page deletes the cookie and nothing else, which is what "delete cookies" means in the narrow sense. Most browsers today remove the storage and the databases of a site together with its cookies when you clear its data, which takes away every copy at once.',
    'That is why trackers moved their copies to places the browser does not clear with the cookies: the cache, as in step 6, or a description of your device kept on their own server, as in step 8.',
    'Our copies stop counting after 60 minutes, and a cookie that comes back gets only the time that was left. A real script sets no such limit.',
  ],
  whoUsesIt: [
    {
      statement:
        'A 2014 study of the most visited websites found 33 Flash cookies that were used to bring back more than 175 deleted cookies on 107 of the top 10,000 sites. It was also the first to find a browser database, IndexedDB, used as a hiding place for the copy.',
      sourceIds: ['acar-2014'],
    },
    {
      statement:
        'A 2022 study found that 1,150 of the 30,000 most visited websites brought cookies back with the help of a browser fingerprint, a description of the device that cannot be deleted.',
      sourceIds: ['fouad-2022'],
    },
    {
      statement:
        "In 2020 Safari began to delete everything a site's scripts have stored, not only cookies, after seven days of use in which you did not interact with that site. Its developers gave as the reason that scripts had moved from cookies to other storage.",
      sourceIds: ['webkit-storage-cap'],
    },
  ],
  protection: [
    'Delete all of a site\'s data, not only its cookies. In most browsers this is one action, often called "cookies and site data".',
    'A private window keeps cookies, storage and databases only until you close it.',
    "Copies that are not in your browser at all, like a fingerprint on the tracker's server, are not removed by either. The last step shows that case.",
  ],
  again: 'Visit again',
  actions: {
    'delete-cookie': {
      label: 'Delete the cookie',
      disclosure:
        "Deletes this experiment's cookie from your browser and checks whether the copies are still there. The copies stay. Nothing is sent.",
    },
  },
  labels: {
    tab: 'Cookies of this site',
    now: 'Now',
    'on-arrival': 'When you arrived',
    'before-deletion': 'Before deletion',
    'after-deletion': 'After deletion',
    'after-respawning': 'After the visit',
    empty: 'empty',
    copies: 'Copies kept in',
    noCopies: 'nowhere',
    storageName: 'storage',
    databaseName: 'database',
    storage: "your browser's storage",
    database: 'a database in your browser',
  },
} satisfies ExperimentContent;
