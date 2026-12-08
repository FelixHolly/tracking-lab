import { ExperimentContent } from '../experiment.model';

export const TRACKING_PIXEL_CONTENT_DE = {
  technicalName: 'Zählpixel (Tracking-Pixel)',
  intro: [
    'Eine Seite kann Teile von anderen Websites laden, und jede dieser Websites erfährt, dass du die Seite geöffnet hast.',
    'Das kleinste solche Teil ist ein Bild aus einem einzigen durchsichtigen Punkt, das nur dort liegt, damit dein Browser danach fragt.',
  ],
  disclosure: [
    'Diese Seite lädt ein unsichtbares Bild von unserem Demo-Tracker, einer zweiten Website, die zu diesem Labor gehört. Das passiert zweimal.',
    'Der Server des Trackers notiert, welche Website gefragt hat, wann, und Hashes deiner IP-Adresse und deines Browsernamens.',
    'Der Tracker versucht, ein Cookie mit einer Zufallszahl in deinem Browser abzulegen. Es hält 60 Minuten.',
    'Nichts geht an jemanden außerhalb der vier Websites dieses Labors.',
  ],
  outcomes: {
    'seen-with-cookie': {
      headline:
        'Der Tracker hat dich hier gesehen, und sein Cookie kam zurück.',
      explanation:
        'Ein unsichtbares Bild hat gereicht, um einer zweiten Website zu verraten, dass du auf dieser Seite warst.',
    },
    'seen-without-cookie': {
      headline:
        'Der Tracker hat dich hier gesehen, aber dein Browser hat sein Cookie nicht zurückgeschickt.',
      explanation:
        'Er hat trotzdem erfahren, auf welcher Website du warst, wann, und deine Adresse und deinen Browser.',
    },
    blocked: {
      headline: 'Das Bild hat den Tracker nie erreicht.',
      explanation:
        'Dein Browser oder ein Inhaltsblocker hat die Anfrage gestoppt.',
    },
    'not-attributed': {
      headline:
        'Das Bild wurde geladen, aber der Tracker konnte nicht erkennen, woher die Anfrage kam.',
      explanation:
        'Dein Browser hat verborgen, auf welcher Seite er war, also hat der Tracker nichts notiert.',
    },
  },
  followUp:
    'Probier das: Öffne die Netzwerkansicht deines Browsers, prüfe noch einmal und such die zwei Anfragen an den Tracker. Auf der Seite selbst ist davon nichts zu sehen.',
  howItWorks: [
    'Enthält eine Seite ein Bild von einer anderen Website, holt dein Browser es von dort, ohne dich zu fragen. Diese Anfrage ist eine gewöhnliche Anfrage wie die in Schritt 1, die andere Website erhält also deine IP-Adresse und die Beschreibung deines Browsers.',
    'Dein Browser sagt der anderen Website auch, woher die Anfrage kommt. Heute kürzen Browser das von sich aus auf den Namen der Website. Bis vor wenigen Jahren war es die volle Adresse der Seite, die du gerade gelesen hast.',
    'Mit ihrer Antwort kann die andere Website ein eigenes Cookie mitgeben. Behält dein Browser es, reist dieselbe Nummer bei jeder späteren Anfrage an diese Website mit, egal von welcher Seite sie abgeschickt wird.',
    'Wir haben absichtlich zweimal gefragt. Ein Server weiß erst, dass ein Cookie behalten wurde, wenn eine spätere Anfrage es zurückbringt.',
    'Derselbe Trick funktioniert in E-Mails. Eine Nachricht mit so einem Bild verrät dem Absender, dass sie geöffnet wurde, wann, und von welcher Adresse aus.',
    'Unser Tracker hat nur Hashes deiner Adresse und deines Browsers behalten. Um dir das Ergebnis zu zeigen, hat unser Server sie mit der Anfrage verglichen, die diese Seite gerade geschickt hat.',
  ],
  whoUsesIt: [
    {
      statement:
        'Meta beschreibt sein Pixel als ein Stück Code, mit dem der Betreiber einer Website verfolgen kann, was Besucher dort tun.',
      sourceIds: ['meta-pixel'],
    },
    {
      statement:
        'Eine Erhebung von 2024 fand auf 95 Prozent der gemessenen Websites am Desktop und auf 94 Prozent am Handy mindestens einen Tracker.',
      sourceIds: ['almanac-2024-privacy'],
    },
    {
      statement:
        'In einer Studie mit 12.618 E-Mails von 902 Absendern enthielten 85 Prozent Inhalte, die von Dritten geladen wurden, und etwa 30 Prozent gaben beim Öffnen die E-Mail-Adresse des Empfängers an solche Dritte weiter.',
      sourceIds: ['englehardt-2018'],
    },
    {
      statement:
        'Seit Version 85 schickt Chrome bei Anfragen an andere Websites von sich aus nur noch den Namen der Website mit und nicht mehr die volle Adresse der Seite.',
      sourceIds: ['chrome-referrer-default'],
    },
  ],
  protection: [
    'Ein Inhaltsblocker stoppt Anfragen an bekannte Tracking-Websites, bevor sie abgeschickt werden. Der Tracker erfährt dann gar nichts.',
    'Browser, die Cookies von anderen Websites ablehnen, verhindern, dass der Tracker dich später wiedererkennt. Jede einzelne Anfrage sieht er trotzdem.',
    'Schalte in deinem E-Mail-Programm das automatische Laden externer Bilder ab oder nutze einen Maildienst, der Bilder an deiner Stelle abruft.',
  ],
  labels: {
    tab: 'Die Notiz des Trackers',
    site: 'Website, auf der du warst',
    'site-lab': 'dieses Labor',
    time: 'Wann',
    requests: 'Anfragen, die der Tracker gezählt hat',
    sameAddress: 'Dieselbe IP-Adresse, die du uns geschickt hast',
    sameBrowser: 'Dieselbe Browser-Beschreibung',
    cookieReturned: 'Sein Cookie kam zurück',
    yes: 'ja',
    no: 'nein',
    hashes:
      'Der Tracker hat nur Hashes behalten. Wir können Adresse und Browser deshalb bestätigen, aber nicht ausgeben, was er gesehen hat.',
  },
} satisfies ExperimentContent;
