import { ExperimentContent } from '../experiment.model';

export const ETAG_CONTENT_EN = {
  technicalName: 'ETag tracking',
  intro: [
    'Your browser keeps copies of files to load pages faster.',
    'A server can hide a number in that copy and read it back on your next visit.',
  ],
  disclosure: [
    'Your browser stores one small file holding a random number.',
    'Our server remembers a hash of that number for 60 minutes.',
  ],
  outcomes: {
    recognised: {
      headline: 'Recognised. The server has seen this number {visits} times.',
      explanation: 'No cookie was used.',
    },
    'cache-not-reused': {
      headline: 'Your browser did not reuse its stored copy.',
      explanation:
        'Without the copy, the server cannot recognise you this way.',
    },
  },
  followUp:
    "Try this: delete this site's cookies and check again. Then try a private window.",
  howItWorks: [
    'When your browser stores a file, the server can attach a label to it, called an ETag. The label is meant to tell whether the file has changed.',
    'The next time a page needs that file, your browser sends the label back and asks whether its copy is still good. Our server gave your browser a label that no other visitor has, so the question alone tells us who is asking.',
    'No cookie is involved, so deleting cookies changes nothing. The label lives in the cache, the place where your browser keeps its copies.',
    'This experiment stays on one site. Following you from site to site this way no longer works in current browsers, because each site now gets a cache of its own.',
  ],
  whoUsesIt: [
    {
      statement:
        'In 2011, researchers studying the 100 most visited websites found ETag values being used to bring back identifiers that visitors had deleted.',
      sourceIds: ['ayenson-2011'],
    },
    {
      statement:
        'Chrome has kept a separate cache for each site since version 86, released in October 2020, and named tracking through the cache as one of the reasons.',
      sourceIds: ['chrome-cache-partitioning'],
    },
  ],
  protection: [
    'Clear cached files, not only cookies. Most browsers offer both in the same dialog.',
    'A private window starts with an empty cache and throws it away when you close it.',
    'Against the form that follows you across sites you need to do nothing: current browsers already keep a separate cache for each site.',
  ],
} satisfies ExperimentContent;
