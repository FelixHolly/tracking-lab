import { ExperimentContent } from '../experiment.model';

export const CANVAS_FINGERPRINT_CONTENT_EN = {
  technicalName: 'Canvas fingerprinting',
  intro: [
    'A web page can ask your browser to draw a picture and then look at the result.',
    'Devices draw a little differently, so the picture can give yours away without anything being stored on it.',
  ],
  disclosure: [
    'Your browser draws a small picture that you do not see. This page reads it back and turns it into a short code.',
    'Nothing is sent until you press the second button. The technique itself stores nothing in your browser.',
    "The second button sends the code and a random number for this tab to our server. The server remembers a hash of both and counts how often it has seen the picture. The random number lets it tell your own questions from someone else's, and it is kept with your dossier in this tab.",
  ],
  outcomes: {
    drawn: {
      headline: 'Your browser drew this picture and let this page read it.',
      explanation:
        'Nothing has been sent. Devices differ in how they draw, so the picture can work like a number. Ask our server whether it knows yours.',
    },
    'changes-every-read': {
      headline:
        'Your browser gave a different picture each time this page read it.',
      explanation:
        'It changes what a page reads from a drawing by small random amounts. A picture that never repeats cannot recognise you.',
    },
    'read-blocked': {
      headline: 'Your browser did not let this page read the picture.',
      explanation: 'Without the picture there is nothing to compare.',
    },
    recognised: {
      headline:
        'Recognised. Our server has seen exactly this picture before, outside this tab.',
      explanation:
        'That was you in another window, or someone whose device and browser draw exactly like yours. Nothing was stored in your browser for this.',
    },
    'recognised-earlier': {
      headline:
        'Recognised earlier in this tab. This time our server saw the picture only from this tab.',
      explanation:
        'The other sighting has since expired, or was forgotten in the other window. Being recognised once is enough to show it: this picture can serve as a number for your device.',
    },
    'only-this-tab': {
      headline:
        'Not recognised. In the last hour our server saw this picture only from this tab.',
      explanation:
        'Open this page in a private window and ask again there. If you are recognised there, the picture gives you away. If not, your browser draws a different picture in each session, and that protects you.',
    },
  },
  followUp:
    'Try this: ask from a private window, and from another browser on the same device.',
  howItWorks: [
    'The script gives your browser a short list of drawing instructions: two lines of text in two typefaces, one emoji, a rectangle and three overlapping circles. The drawing happens on a surface that is never put on the page, so you see nothing.',
    'Then the script reads the finished picture back, dot by dot. Which exact shade each dot gets depends on your graphics hardware and its driver, on the fonts installed, on how your system draws emoji and on how it smooths the edges of letters. The instructions are the same for everyone; the result is not.',
    'The script turns all the dots into a code of 64 characters. Two pictures that differ in a single dot give two completely different codes. That code is the fingerprint.',
    'The technique writes nothing to your browser. There is no cookie to delete and no storage to clear. The site only has to ask your browser to draw again.',
    'The picture alone often does not single out one person: two phones of the same model with the same software draw the same picture. Trackers therefore combine it with many other signals, such as the screen size, the time zone and the list of fonts.',
    'Our server keeps a hash of the code and a count for at most 60 minutes. A real tracker needs nothing more. So that we can tell your own questions from a sighting somewhere else, this tab sends a random number along, which is kept as a hash too. When you forget everything, the server takes off what this tab sent.',
  ],
  whoUsesIt: [
    {
      statement:
        'Researchers described in 2012 how a web page can fingerprint a device by drawing on a canvas and reading the result.',
      sourceIds: ['mowery-2012'],
    },
    {
      statement:
        'A 2014 study found scripts that did this on more than 5 percent of the 100,000 most visited websites. It explains that the same text is drawn differently depending on the operating system, the fonts, the graphics card, its driver and the browser.',
      sourceIds: ['acar-2014'],
    },
    {
      statement:
        'A measurement of the one million most visited websites in January 2016 found canvas fingerprinting on 14,371 of them, caused by scripts from about 400 different domains.',
      sourceIds: ['englehardt-2016'],
    },
    {
      statement:
        'A 2024 survey found the most widespread fingerprinting library on 0.57 percent of all websites it examined.',
      sourceIds: ['almanac-2024-privacy'],
    },
    {
      statement:
        'Brave announced in 2020 that it adds small random changes to what a page reads from a canvas: different sites get different values, and the same site gets different values in the next session.',
      sourceIds: ['brave-2020'],
    },
    {
      statement:
        'Safari adds tiny amounts of noise to the dots a page has drawn on a canvas. In 2024 this was part of private browsing and could be switched on for all browsing.',
      sourceIds: ['webkit-private-browsing'],
    },
  ],
  protection: [
    'You cannot delete a fingerprint, because it is not stored on your device. What helps is a browser that makes the picture useless.',
    'Some browsers change the picture slightly and differently for each site and each session. Within one visit it stays the same, which is why this page can only show the difference when you ask again from a new private window.',
    'Blocking the scripts of known trackers also helps, because a script that does not run cannot ask for a drawing.',
  ],
  again: 'Draw again',
  actions: {
    recognise: {
      label: 'Can I be recognised?',
      disclosure:
        'Sends the code of your picture and a random number for this tab to our server. It keeps a hash of both for at most 60 minutes and tells you whether it has seen the same picture from anywhere else.',
    },
  },
  labels: {
    tab: 'Canvas picture',
    imageAlt:
      'The test picture as your browser drew it: two lines of text, an emoji, an orange rectangle and three overlapping circles.',
    code: 'Short form of the code',
    secondRead: 'Second read',
    seenElsewhere: 'Seen from elsewhere in the last hour',
    seenFromThisTab: 'Sent from this tab',
  },
} satisfies ExperimentContent;
