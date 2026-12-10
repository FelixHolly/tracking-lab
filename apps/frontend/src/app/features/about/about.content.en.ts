import { SOURCE_URL } from '../../core/config/site';
import { AboutContent } from './about.content';

export const ABOUT_CONTENT_EN = {
  title: 'About this site',
  lead: 'Most people have heard that websites track them. Few have seen it. Tracking Lab runs the techniques on your own browser, one at a time, and shows you what each one learned.',
  sections: [
    {
      heading: 'Why it exists',
      paragraphs: [
        'Reading that a cookie can follow you is one thing. Watching a number travel with you from a news site to a shop is another.',
        'The site is written for people who are not developers. Every step says in plain words what happened, shows the code that did it, names who uses the technique and tells you what you can do about it. What was found goes into your dossier, so you can see how the pieces add up.',
      ],
    },
    {
      heading: 'A tracking demo must not track',
      paragraphs: [
        'The site holds itself to nine rules. Each one is checked by an automated test, so a change that breaks a rule fails the build.',
      ],
      numbered: [
        'Before you press a button, a page sets no cookie, stores nothing and contacts no service in the background.',
        'A press does only what the box next to the button says. A second button has its own box.',
        'Nothing about visitors is written to disk: no database, no access log.',
        "In the server's memory, anything that came from a visitor is held only as a keyed hash. The key is new every time the server starts.",
        'Every record on the server is deleted at most 60 minutes after it was created. Coming back does not extend that.',
        'No visitor data goes to anyone else: no analytics, no content network, no font services, no lookup services.',
        '"Forget everything now" deletes the server\'s records at once and clears what the experiments stored for this site in your browser.',
        'The code you are shown is the code that ran. It is read from the source files when the site is built.',
        'The news site, the shop and the tracker do nothing for a visitor who did not start an experiment in the lab.',
      ],
    },
    {
      heading: 'The code is public',
      paragraphs: [
        'You do not have to take our word for any of this. The whole site, the server and the tests behind the nine rules are open for anyone to read.',
      ],
      link: { label: 'Source code on GitHub', url: SOURCE_URL },
    },
    {
      heading: 'Where the claims come from',
      paragraphs: [
        'When a step says how common a technique is, it names the source and the date it was read. You will find them in the section "Who uses this" on each step.',
      ],
    },
    {
      heading: 'Location data',
      paragraphs: [
        'The approximate location in step 1 comes from the free database of DB-IP, used under the licence CC BY 4.0. The lookup runs against a file on our server. No address is sent to a lookup service.',
      ],
      link: { label: 'IP geolocation by DB-IP', url: 'https://db-ip.com' },
    },
  ],
} satisfies AboutContent;
