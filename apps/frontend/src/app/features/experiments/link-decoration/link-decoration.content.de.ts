import { ExperimentContent } from '../experiment.model';

export const LINK_DECORATION_CONTENT_DE = {
  technicalName: 'Link-Dekoration (Link Decoration)',
  intro: [
    'Ein Tracker, dem kein eigenes Cookie erlaubt ist, kann trotzdem eine Nummer von einer Website zur nächsten weiterreichen.',
    'Er schreibt die Nummer in den Link, auf den du klickst, und liest sie bei deiner Ankunft aus der Adresse.',
  ],
  disclosure: [
    'Du machst denselben kurzen Ausflug in diesem Tab: zu unserer Demo-Nachrichtenseite, dann zu unserem Demo-Shop, dann zurück hierher.',
    'Auf der Nachrichtenseite speichert das Skript des Trackers eine Zufallszahl in einem Cookie, das der Nachrichtenseite gehört. Es hält 60 Minuten. Wird die Zahl unterwegs aus dem Link entfernt, macht das Skript im Shop dasselbe.',
    'Das Skript hängt diese Zahl an den Link zum Shop. Im Shop liest es die Zahl aus der Adresse.',
    'Der Server des Trackers merkt sich von jeder Seite einen Hash der Zahl.',
    'Die Adresse jeder Seite enthält eine Laufnummer, damit diese Seite dir bei der Rückkehr dein Ergebnis zeigen kann.',
    'Nichts geht an jemanden außerhalb der vier Websites dieses Labors.',
  ],
  outcomes: {
    'linked-both': {
      headline: 'Verfolgt. Beide Nummern im Link sind im Shop angekommen.',
      explanation:
        'Der Tracker hat deine beiden Besuche ohne eigenes Cookie verbunden.',
    },
    'linked-unknown-only': {
      headline:
        'Verfolgt. Dein Browser hat die bekannte Nummer entfernt, aber die unbekannte kam durch.',
      explanation:
        'Listen bekannter Namen können keinen Namen abfangen, den noch niemand gesehen hat.',
    },
    'linked-known-only': {
      headline:
        'Verfolgt. Eine der beiden Nummern im Link ist im Shop angekommen.',
      explanation:
        'Eine reicht dem Tracker, um deine beiden Besuche zu verbinden.',
    },
    stripped: {
      headline: 'Keine der beiden Nummern im Link ist im Shop angekommen.',
      explanation:
        'Dein Browser oder eine Erweiterung hat sie unterwegs entfernt.',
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
    'Probier das: Sieh dir auf der Nachrichtenseite die Adresse des Links an, bevor du klickst. Im Shop schau in die Adresszeile.',
  howItWorks: [
    'Das Skript des Trackers läuft innerhalb der Seite der Nachrichtenseite. Dort darf es, was die Nachrichtenseite selbst darf, auch ein Cookie setzen, das der Nachrichtenseite gehört. Für deinen Browser sieht es aus wie ein Cookie der Website, die du gerade besuchst.',
    'Dann ändert das Skript jeden Link, der zu einer anderen Website führt, und hängt seine Nummer an die Adresse. Solche Anhängsel hast du schon gesehen: lange Codes hinter einem Fragezeichen, mit Namen wie fbclid oder gclid.',
    'Im Shop liest dasselbe Skript die Nummer aus der Adresse und meldet sie dem Tracker. Der Tracker weiß jetzt, dass der Besucher der Nachrichtenseite und der Besucher des Shops dieselbe Person sind. Ein Cookie der eigenen Domain des Trackers war nicht beteiligt.',
    'Wir haben die Nummer zweimal angehängt: einmal unter einem Namen, den Sperrlisten kennen, fbclid, und einmal unter einem Namen, den wir uns ausgedacht haben, visit_ref. Browser, die Links säubern, arbeiten mit Listen bekannter Namen, ein neuer Name kommt also durch.',
    'Die Laufnummer, die dich hierher zurückgebracht hat, ist dieselbe Technik, ehrlich eingesetzt.',
  ],
  whoUsesIt: [
    {
      statement:
        'Forschende, die das 2022 gemessen haben, fanden bei mehr als acht Prozent der aufgezeichneten Seitenwechsel Kennungen, die von Website zu Website weitergereicht wurden.',
      sourceIds: ['uid-smuggling-2022'],
    },
    {
      statement:
        'Seit 2019 begrenzt Safari Cookies auf einen Tag, wenn ein Skript sie auf einer Seite schreibt, auf die dich ein bekannter Tracker über einen dekorierten Link geschickt hat.',
      sourceIds: ['webkit-itp-2-2'],
    },
    {
      statement:
        'Seit Version 102 vom Juni 2022 entfernt Firefox bekannte Tracking-Parameter aus Adressen, wenn der Schutz vor Aktivitätenverfolgung auf streng steht.',
      sourceIds: ['firefox-102'],
    },
    {
      statement:
        'Seit Version 17 entfernt Safari in privaten Fenstern eine Reihe bekannter Tracking-Parameter aus Adressen. Für normale Fenster lässt sich der Schutz in den Einstellungen einschalten.',
      sourceIds: ['webkit-private-browsing-2'],
    },
  ],
  protection: [
    'Browser, die Links säubern, tun das meist nur in privaten Fenstern oder in einer strengen Einstellung. Sieh nach, welche Einstellung deiner benutzt.',
    'Ein Inhaltsblocker, der das Skript des Trackers gar nicht erst lädt, stoppt die Technik an der Quelle, auf beiden Websites.',
    'Du kannst alles hinter dem Fragezeichen aus einer Adresse löschen, bevor du sie teilst oder öffnest. Die meisten Seiten funktionieren auch ohne.',
    'Keine Liste schützt vor einem Namen, den sie nicht kennt. Genau diese Grenze zeigt dieses Experiment.',
  ],
  labels: {
    tab: 'In der Adresse des Shops',
    arrived: 'angekommen',
    removed: 'nicht angekommen',
  },
} satisfies ExperimentContent;
