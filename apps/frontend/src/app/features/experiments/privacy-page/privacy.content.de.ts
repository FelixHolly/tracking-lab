import { PrivacyContent } from './privacy.content';

export const PRIVACY_CONTENT_DE = {
  title: 'Datenschutz',
  lead: 'Diese Website zeigt dir Tracking. Abgesehen von den Experimenten, die du selbst startest, trackt sie dich nicht.',
  before: {
    heading: 'Bevor du etwas drückst',
    paragraphs: [
      'Um dir eine Seite zu schicken, erhält unser Server, was jeder Webserver erhält: deine IP-Adresse und die Header, die dein Browser mitschickt. Er nutzt sie, um die Anfrage zu beantworten, und schreibt kein Protokoll darüber.',
      'Solange du keinen Knopf drückst, setzt eine Seite kein Cookie, speichert nichts in deinem Browser und kontaktiert im Hintergrund keinen Dienst. Es gibt keine Analyse-Dienste und keine Werbung, und nichts wird von anderen Firmen geladen. Selbst die Schriften kommen von unserem eigenen Server.',
    ],
  },
  experiments: {
    heading: 'Was jedes Experiment tut',
    intro:
      'Ein Experiment läuft nur, wenn du seinen Knopf drückst. Der Kasten neben dem Knopf sagt, was ein Klick darauf bewirkt. Hier stehen dieselben Zeilen für alle acht Schritte.',
    furtherButton: 'Zweiter Knopf, „{label}“:',
  },
  after: [
    {
      heading: 'Was unser Server behält',
      paragraphs: [
        'Unser Server hat keine Datenbank und schreibt nichts über Besucher auf die Festplatte. Was ein Experiment braucht, liegt im Arbeitsspeicher, höchstens 60 Minuten ab dem Moment, in dem es entstanden ist. Ein erneuter Besuch verlängert diese Zeit nicht.',
        'Alles, was von dir stammt, etwa eine Kennung oder der Code eines Bildes, liegt nur als Hash mit Schlüssel vor. Das ist ein Stellvertreter, der aus dem Wert und einem geheimen Schlüssel berechnet wird. Der Schlüssel existiert nur im Arbeitsspeicher und ist bei jedem Start des Servers neu. Der Wert selbst wird nicht aufbewahrt.',
        'Zum Schutz vor Missbrauch zählt der Server außerdem eine Minute lang die Anfragen pro Adresse, ebenfalls nur als Hash mit Schlüssel.',
      ],
    },
    {
      heading: 'Was in deinem Browser bleibt',
      paragraphs: [
        'Dein Dossier liegt nur in diesem Tab. Es ist weg, sobald der Tab endgültig geschlossen ist.',
        'Manche Experimente legen ein Cookie oder einen gespeicherten Wert in deinem Browser ab, weil genau das die Technik ist, die sie zeigen. Die Liste oben nennt jedes davon. Ihre Cookies verfallen nach höchstens 60 Minuten. Gespeicherte Werte haben kein eigenes Ablaufdatum, deshalb beachten die Experimente sie nach einer Stunde nicht mehr.',
        'Sobald ein Experiment gelaufen ist, erscheint am Fuß jeder Seite der Knopf „Jetzt alles vergessen“. Er löscht sofort die Einträge auf unserem Server und das, was die Experimente für diese Website in deinem Browser gespeichert haben. Zwei Dinge erreicht er nicht: Cookies, die die Nachrichtenseite, der Shop und der Tracker gesetzt haben, und die kleine Datei, die Schritt 6 im Cache deines Browsers hinterlässt. Ohne die Einträge auf unserem Server bedeuten sie nichts, und die Cookies verfallen innerhalb einer Stunde.',
      ],
    },
    {
      heading: 'Die Nachrichtenseite, der Shop und der Tracker',
      paragraphs: [
        'An manchen Experimenten sind eine Nachrichtenseite, ein Shop und ein Tracker beteiligt. Alle drei gehören zu diesem Projekt und laufen auf demselben Server wie das Labor. Sie antworten mit einer Erklärseite, solange du das Experiment nicht im Labor gestartet hast.',
      ],
    },
    {
      heading: 'Was an andere geht',
      paragraphs: [
        'Die Website schickt nichts über dich an andere Firmen und lädt nichts von ihnen. Ein Link zu einer Quelle ist ein gewöhnlicher Link: Die andere Website erfährt von deinem Besuch nur, wenn du ihm folgst.',
      ],
    },
  ],
} satisfies PrivacyContent;
