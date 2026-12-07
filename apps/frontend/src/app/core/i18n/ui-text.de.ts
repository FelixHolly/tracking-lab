import { UiText } from './ui-text.model';

export const UI_TEXT_DE = {
  skipToContent: 'Zum Inhalt springen',
  languageSwitch: 'Sprache',
  languageNames: { en: 'English', de: 'Deutsch' },
  dossierLink: 'Dein Dossier',
  run: 'In meinem Browser ausführen',
  checkAgain: 'Noch einmal prüfen',
  disclosureHeading: 'Wenn du auf den Knopf drückst',
  staysOnSite: 'Nichts verlässt diese Website.',
  serverKeeps: 'Unser Server behält das höchstens 60 Minuten.',
  needsJavaScript:
    'Die Experimente brauchen JavaScript. Alles andere auf dieser Seite funktioniert ohne.',
  failed:
    'Das hat nicht geklappt. Unser Server war nicht erreichbar. Es wurde nichts gespeichert. Du kannst es noch einmal versuchen.',
  outcome: {
    exposed: 'Hat in deinem Browser funktioniert',
    protected: 'Von deinem Browser gestoppt',
    inconclusive: 'Kein eindeutiges Ergebnis',
    failed: 'Nicht ausgeführt',
  },
  howItWorks: 'So funktioniert es, mit dem Code',
  whoUsesIt: 'Wer das einsetzt',
  protection: 'So schützt du dich',
  codeBrowser: 'Läuft in deinem Browser',
  codeServer: 'Läuft auf unserem Server',
  stepOf: 'Schritt {n} von 8',
  inPreparation: 'In Vorbereitung',
  next: 'Weiter: {title}',
  act: {
    'every-site': 'Was jede Website sieht',
    'who-else': 'Wer sonst noch zusieht',
    'not-enough': 'Warum Cookies löschen nicht reicht',
  },
  technique: {
    'request-data': 'Was du sendest, bevor irgendetwas passiert',
    'first-party-storage': 'Eine Nummer mit deinem Namen',
    'tracking-pixel': 'Ein unsichtbares Bild',
    'third-party-cookie': 'Von Seite zu Seite verfolgt',
    'link-decoration': 'Dieselbe Reise ohne dieses Cookie',
    etag: 'Eine Kennung ohne Cookie',
    'cookie-respawning': 'Das Cookie, das zurückkommt',
    'canvas-fingerprint': 'Gar nichts gespeichert',
  },
  notFound: {
    title: 'Diese Seite gibt es nicht',
    home: 'Zurück zum Anfang',
  },
  home: {
    headline: 'Sieh zu, wie dein eigener Browser getrackt wird',
    lead: 'Websites erkennen dich auf mehr Arten als nur mit Cookies. Hier probierst du die Techniken einzeln an dir selbst aus und siehst, was jede über dich erfährt.',
    run: 'Zeig mir, was diese Seite sehen kann',
    toLab: 'Weiter zum geführten Labor',
  },
  lab: {
    title: 'Das Labor',
    lead: 'Acht Experimente in drei Teilen. Geh sie der Reihe nach durch oder such dir aus, was dich neugierig macht.',
  },
  dossier: {
    title: 'Dein Dossier',
    subtitle:
      'Was ein Tracker nach {done} von 8 Experimenten über dich wissen könnte',
    empty: 'Noch nichts. Starte das erste Experiment.',
    location: 'Wo du bist',
    device: 'Was du benutzt',
    identifier: 'Woran man dich erkennt',
    journey: 'Wo du warst',
    defence: 'Was dein Browser gestoppt hat',
    note: 'Nur in diesem Tab gespeichert. Unser Server hält Hashes höchstens 60 Minuten.',
  },
  facts: {
    'ip-address': 'IP-Adresse',
    'ip-location': 'Ungefährer Standort',
    network: 'Netzbetreiber',
    browser: 'Browser',
    system: 'System',
    languages: 'Sprachen',
    'came-from': 'Gekommen von',
    'cache-identifier': 'Cache-Nummer',
    'cache-not-reused': 'Cache-Kopie nicht wiederverwendet',
  },
  forget: {
    button: 'Jetzt alles vergessen',
    done: 'Alles ist vergessen.',
    partial:
      'Aus diesem Browser entfernt. Unser Server war nicht erreichbar, seine Einträge verfallen von selbst innerhalb von 60 Minuten.',
  },
} satisfies UiText;
