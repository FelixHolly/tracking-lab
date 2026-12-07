import { ExperimentContent } from '../experiment.model';

export const REQUEST_DATA_CONTENT_EN = {
  technicalName: 'IP address and request headers',
  intro: [
    'To show you a page, your browser has to ask a server for it.',
    'That question already carries your address on the internet, your browser, your system and your languages.',
  ],
  disclosure: [
    'Your browser asks our server one question, and the server answers with what it could read from that request.',
  ],
  outcomes: {
    'request-read': {
      headline: 'This is what one request told us.',
      explanation: 'Every site you open receives the same.',
    },
  },
  followUp:
    'A VPN, Tor or a relay service changes the address and location a site sees. The rest stays the same.',
  howItWorks: [
    'Every request travels from your internet address, the IP address, so that the answer can find its way back. From that address a site can look up roughly where you are and which company connects you. We look it up in a file on our own server, so your address is not passed on to anyone.',
    'With each request your browser also sends a few lines about itself, called headers. One names your browser and your system. Another lists the languages you prefer.',
    'None of this needs a cookie, a script or your consent. It arrives with the very first request, before anything on the page has run.',
    'On their own these details rarely single you out. Combined with others they narrow down who you are, which is what the later steps of the lab show.',
  ],
  whoUsesIt: [
    {
      statement:
        'Google Analytics, a statistics service built into many websites, states that it uses the IP address of each visitor to work out their country and city before it discards the address.',
      sourceIds: ['analytics-regional-data'],
    },
    {
      statement:
        'Chrome has been sending a shorter description of itself since 2022. Google gives as the reason that the full line can be used to recognise a browser without storing anything on it.',
      sourceIds: ['chrome-user-agent-reduction'],
    },
  ],
  protection: [
    'You cannot switch this off. Without an address, no answer could reach you.',
    'A VPN, the Tor Browser or a relay service such as iCloud Private Relay puts another address in front of yours. The site then sees that address and its location instead.',
    'Your browser and system are harder to hide. A common browser in its standard setup makes you look like many other people.',
  ],
  labels: {
    tab: 'From one request',
    userAgent: 'The full line your browser sent about itself',
    privacySignal:
      'Your browser also sent the Global Privacy Control signal, a request not to sell or share your data.',
    credit: 'Location data:',
  },
} satisfies ExperimentContent;
