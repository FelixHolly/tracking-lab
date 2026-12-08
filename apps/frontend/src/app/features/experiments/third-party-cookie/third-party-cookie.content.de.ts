import { ExperimentContent } from '../experiment.model';

export const THIRD_PARTY_COOKIE_CONTENT_DE = {
  technicalName: 'Drittanbieter-Cookie (Third-Party-Cookie)',
  intro: [
    'Hat dieselbe Firma ein Stück ihres Codes auf vielen Websites, bekommt sie auf jeder davon eine Anfrage von deinem Browser.',
    'Zeigt dein Browser ihr jedes Mal dasselbe Cookie, kann die Firma die besuchten Websites zu einer Chronik aneinanderreihen.',
  ],
  disclosure: [
    'Du verlässt diese Seite für einen kurzen Ausflug in diesem Tab: zu unserer Demo-Nachrichtenseite, dann zu unserem Demo-Shop, dann zurück hierher.',
    'Beide Seiten laden unseren Demo-Tracker. Er versucht, ein Cookie mit einer Zufallszahl in deinem Browser abzulegen. Es hält 60 Minuten.',
    'Der Server des Trackers merkt sich pro Seite einen Hash dieser Zahl und ob dein Browser sie zurückgeschickt hat.',
    'Die Adresse jeder Seite enthält eine Laufnummer, damit diese Seite dir bei der Rückkehr dein Ergebnis zeigen kann.',
    'Nichts geht an jemanden außerhalb der vier Websites dieses Labors.',
  ],
  outcomes: {
    linked: {
      headline:
        'Verfolgt. Der Tracker hat auf der Nachrichtenseite und im Shop dasselbe Cookie gesehen.',
      explanation: 'Für den Tracker gehören beide Besuche zu einer Person.',
    },
    'kept-apart': {
      headline:
        'Dein Browser hat dem Tracker auf jeder Seite ein anderes Cookie gegeben.',
      explanation:
        'Der Tracker kann nicht erkennen, dass beide Besuche von dir waren.',
    },
    'not-accepted': {
      headline:
        'Dein Browser hat das Cookie des Trackers auf keiner der beiden Seiten zurückgeschickt.',
      explanation:
        'Ohne das Cookie kann der Tracker die beiden Besuche auf diesem Weg nicht verbinden.',
    },
    'tracker-blocked': {
      headline: 'Der Tracker wurde auf keiner der beiden Seiten geladen.',
      explanation:
        'Dein Browser oder ein Inhaltsblocker hat ihn gestoppt, bevor er etwas tun konnte.',
    },
    unclear: {
      headline: 'Der Ausflug hat kein eindeutiges Ergebnis gebracht.',
      explanation:
        'Der Tracker hat nicht von beiden Seiten gehört. Bleib auf jeder Seite einen Moment und versuch es noch einmal.',
    },
  },
  followUp:
    'Probier das: Mach den Ausflug noch einmal in einem anderen Browser oder in einem privaten Fenster und vergleiche die Ergebnisse.',
  howItWorks: [
    'Die Nachrichtenseite und der Shop enthalten beide eine Zeile, die ein Skript von unserem Tracker lädt. Echte Websites haben solche Zeilen für Werbung, Statistik oder Teilen-Knöpfe.',
    'Ein Cookie gehört der Website, die es gesetzt hat, nicht der Seite, die du gerade ansiehst. Wenn dein Browser nicht eingreift, wird das Cookie des Trackers deshalb von jeder Seite aus, die ihn lädt, an den Tracker geschickt. Weil du in dem Moment die Website von jemand anderem besuchst, heißt es Drittanbieter-Cookie.',
    'Auf jeder Seite hat das Skript des Trackers zweimal bei seinem Server angefragt. Die erste Antwort hat versucht, das Cookie zu setzen. Die zweite Anfrage hat gezeigt, ob dein Browser es zurückschickt.',
    'Unser Server hat dann verglichen, was auf den beiden Websites ankam. Dieselbe Nummer auf beiden heißt: ein gemeinsamer Cookie-Topf. Verschiedene Nummern heißen: Dein Browser führt pro Website einen eigenen Topf. Gar keine Nummer heißt: Er hat das Cookie abgelehnt.',
    'Die Laufnummer in der Adresse bringt nur dein Ergebnis zurück auf diese Seite. Sie hat die Besuche nicht verbunden. Sie ist aber ein kleines Beispiel für die Technik im nächsten Schritt.',
  ],
  whoUsesIt: [
    {
      statement:
        'Eine Erhebung von 2024 über die eine Million meistbesuchten Websites ergab, dass etwa 61 Prozent der Cookies dort von anderen Firmen als der Website selbst gesetzt wurden.',
      sourceIds: ['almanac-2024-cookies'],
    },
    {
      statement:
        'Safari blockiert seit März 2020 von sich aus Cookies für Inhalte von anderen Websites.',
      sourceIds: ['webkit-full-blocking'],
    },
    {
      statement:
        'Firefox am Desktop gibt seit Juni 2022 von sich aus jeder Website einen eigenen Cookie-Topf, ein Tracker bekommt also auf jeder Website ein anderes Cookie.',
      sourceIds: ['mozilla-total-cookie-protection'],
    },
    {
      statement:
        'Google hat im April 2025 erklärt, dass Chrome Drittanbieter-Cookies weiter als Wahlmöglichkeit in den Einstellungen anbietet und keine eigene Abfrage einführt. Im privaten Modus blockiert Chrome sie von sich aus.',
      sourceIds: ['chrome-cookie-choice'],
    },
  ],
  protection: [
    'Nimm einen Browser, der Drittanbieter-Cookies von sich aus blockiert oder pro Website trennt. Safari und Firefox tun das.',
    'In Chrome kannst du Drittanbieter-Cookies in den Datenschutz-Einstellungen blockieren.',
    'Ein Inhaltsblocker verhindert, dass das Skript des Trackers überhaupt geladen wird.',
    'Nichts davon hilft gegen einen Tracker, der kein eigenes Cookie braucht. Der nächste Schritt zeigt einen Weg.',
  ],
  labels: {
    tab: 'Was beim Tracker ankam',
    newsRequests: 'Anfragen von der Nachrichtenseite',
    shopRequests: 'Anfragen vom Shop',
  },
} satisfies ExperimentContent;
