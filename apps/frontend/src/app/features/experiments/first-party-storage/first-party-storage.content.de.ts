import { ExperimentContent } from '../experiment.model';

export const FIRST_PARTY_STORAGE_CONTENT_DE = {
  technicalName: 'First-Party-Cookie und lokaler Speicher',
  intro: [
    'Eine Website kann deinen Browser bitten, einen kleinen Zettel aufzubewahren und ihn bei jedem Besuch wieder vorzuzeigen.',
    'Steht auf dem Zettel eine Nummer, die sonst niemand hat, weiß die Website bei jedem Wiederkommen, dass du es bist.',
  ],
  disclosure: [
    'Unser Server legt ein Cookie mit einer Zufallszahl in deinem Browser ab. Es hält 60 Minuten.',
    'Ein Skript auf dieser Seite speichert eine zweite Zufallszahl im Speicher deines Browsers für diese Website.',
    'Unser Server merkt sich einen Hash der Cookie-Nummer und zählt deine Besuche.',
  ],
  outcomes: {
    recognised: {
      headline: 'Wiedererkannt. Das ist Besuch {visits}.',
      explanation:
        'Dein Browser hat die Zahlen behalten, die diese Website ihm gegeben hat, und sie wieder vorgezeigt.',
    },
    'nothing-kept': {
      headline:
        'Dein Browser hat weder das Cookie noch die gespeicherte Zahl behalten.',
      explanation:
        'Ohne sie kann dich diese Website auf diesem Weg nicht wiedererkennen.',
    },
  },
  followUp:
    'Probier das: Schließ diesen Tab, öffne die Seite neu und starte das Experiment noch einmal. Dein Dossier ist weg, aber die Zählung läuft weiter.',
  howItWorks: [
    'Ein Cookie ist ein kurzer Text, den ein Server deinem Browser zusammen mit seiner Antwort mitgibt. Von da an hängt dein Browser ihn an jede Anfrage an dieselbe Adresse. Unser Server hat eine Zufallszahl hineingeschrieben, also verrät ihm jede spätere Anfrage, welcher Browser fragt.',
    'Die zweite Zahl reist nicht von selbst. Ein Skript auf dieser Seite hat sie in den Speicher geschrieben, den dein Browser für diese Website führt, und liest sie von dort. Ein Skript, das sie lesen kann, kann sie auch überallhin schicken.',
    'Beide Zahlen bleiben, wenn du die Seite neu lädst oder den Tab schließt. Unser Cookie endet nach 60 Minuten, weil wir das so festgelegt haben, und unser Skript benutzt die gespeicherte Zahl nicht mehr, sobald sie so alt ist. Eine Website darf auch zwei Jahre wählen oder den Zettel bei jedem Besuch erneuern.',
    'Wir haben dieses Cookie so markiert, dass Skripte es nicht lesen können und dein Browser es nur an dieses eine Experiment schickt. Nur wenige Websites schränken ihre Cookies so stark ein.',
    'Für sich genommen erkennt dich damit eine Website auf ihrer eigenen Seite wieder. Die nächsten Schritte zeigen, was sich ändert, wenn dieselbe Firma auf vielen Websites sitzt.',
  ],
  whoUsesIt: [
    {
      statement:
        'Cookies sind der übliche Weg, auf dem eine Website dich angemeldet hält oder sich deinen Warenkorb merkt. Das wichtigste Nachschlagewerk für Webentwickler beschreibt ein Cookie als kleines Datenstück, das ein Server an einen Browser schickt und das der Browser bei späteren Anfragen zurückschickt.',
      sourceIds: ['mdn-cookies'],
    },
    {
      statement:
        'Eine Erhebung von 2024 über die eine Million meistbesuchten Websites ergab, dass etwa 39 Prozent der Cookies dort von der Website selbst gesetzt wurden und 61 Prozent von anderen Firmen.',
      sourceIds: ['almanac-2024-cookies'],
    },
    {
      statement:
        'Seit 2019 löscht Safari Cookies, die ein Skript geschrieben hat, nach sieben Tagen. Cookies, die der Server setzt, wie das in diesem Experiment, fallen nicht unter diese Grenze.',
      sourceIds: ['webkit-itp-2-1'],
    },
  ],
  protection: [
    'Wenn du in den Browser-Einstellungen Cookies und Website-Daten löschst, sind beide Zahlen weg. Die Website sieht dann einen neuen Besucher.',
    'Ein privates Fenster behält Cookies und Speicher nur, bis du es schließt.',
    'Alle Cookies zu blockieren macht auch Anmeldungen und Warenkörbe kaputt, die genauso funktionieren. Deshalb blockieren Browser die Cookies der Website, die du gerade besuchst, nicht.',
  ],
  labels: {
    tab: 'In deinem Browser aufbewahrt',
    serverVisits: 'Anfragen, die unser Server mit diesem Cookie gezählt hat',
    storageVisits: 'Durchläufe, die dein Browser mit dieser Zahl gezählt hat',
    cookieLine: 'Die Anweisung des Servers an deinen Browser',
    maxAge: 'Max-Age=3600: Dein Browser löscht das Cookie nach 60 Minuten.',
    path: 'Path: Dein Browser schickt es nur an dieses eine Experiment und nicht an den Rest der Website.',
    secure: 'Secure: Es reist nur über eine verschlüsselte Verbindung.',
    httpOnly: 'HttpOnly: Skripte auf der Seite können es nicht lesen.',
    sameSite:
      'SameSite=Strict: Es wird nicht mitgeschickt, wenn eine andere Website hierher verlinkt.',
  },
} satisfies ExperimentContent;
