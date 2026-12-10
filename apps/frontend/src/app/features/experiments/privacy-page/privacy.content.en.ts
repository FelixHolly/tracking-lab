import { PrivacyContent } from './privacy.content';

export const PRIVACY_CONTENT_EN = {
  title: 'Privacy',
  lead: 'This site shows you tracking. Apart from the experiments you start yourself, it does none.',
  before: {
    heading: 'Before you press anything',
    paragraphs: [
      'To send you a page, our server receives what every web server receives: your IP address and the headers your browser sends along. It uses them to answer the request and writes no log of it.',
      'Until you press a button, a page sets no cookie, stores nothing in your browser and contacts no service in the background. There is no analytics and no advertising, and nothing is loaded from other companies. Even the fonts come from our own server.',
    ],
  },
  experiments: {
    heading: 'What each experiment does',
    intro:
      'An experiment runs only when you press its button. The box next to the button says what the press does. Here are the same lines for all eight steps.',
    furtherButton: 'Second button, "{label}":',
  },
  after: [
    {
      heading: 'What our server keeps',
      paragraphs: [
        'Our server has no database and writes nothing about visitors to disk. What an experiment needs is held in memory for at most 60 minutes from the moment it was created. Coming back does not extend that time.',
        'Anything that came from you, such as an identifier or the code of a picture, is held only as a keyed hash. That is a stand-in computed from the value with a secret key. The key exists only in memory and is new every time the server starts. The value itself is not kept.',
        'To stop abuse, the server also counts the requests per address for one minute, again only as a keyed hash.',
      ],
    },
    {
      heading: 'What stays in your browser',
      paragraphs: [
        'Your dossier is kept in this tab only. It is gone once the tab is closed for good.',
        'Some experiments put a cookie or a stored value in your browser, because that is the technique they show. The list above names each of them. Their cookies expire after at most 60 minutes. Stored values have no expiry date of their own, so the experiments ignore them after an hour.',
        'Once an experiment has run, the button "Forget everything now" appears at the foot of every page. It deletes the records on our server at once, and what the experiments stored for this site in your browser. It cannot reach two things: cookies set by the news site, the shop and the tracker, and the small file that step 6 leaves in the cache of your browser. Without the records on our server they mean nothing, and the cookies expire within the hour.',
      ],
    },
    {
      heading: 'The news site, the shop and the tracker',
      paragraphs: [
        'Some experiments involve a news site, a shop and a tracker. All three belong to this project and run on the same server as the lab. They answer with a page of explanation unless you started the experiment in the lab.',
      ],
    },
    {
      heading: 'What goes to others',
      paragraphs: [
        'The site sends nothing about you to other companies and loads nothing from them. A link to a source is an ordinary link: the other site learns of your visit only if you follow it.',
      ],
    },
  ],
} satisfies PrivacyContent;
