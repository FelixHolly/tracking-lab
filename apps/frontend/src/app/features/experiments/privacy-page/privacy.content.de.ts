import { PrivacyContent } from './privacy.content';

export const PRIVACY_CONTENT_DE = {
  title: 'Datenschutz',
  lead: 'Diese Website zeigt dir Tracking. Abgesehen von den Experimenten, die du selbst startest, betreibt sie keines.',
  before: {
    heading: 'Bevor du etwas drückst',
    paragraphs: [
      'Um dir eine Seite zu schicken, erhält unser Server, was jeder Webserver erhält: deine IP-Adresse und die Kopfzeilen, die dein Browser mitschickt. Er nutzt sie, um die Anfrage zu beantworten, und schreibt kein Protokoll darüber.',
      'Solange du keinen Knopf drückst, setzt eine Seite kein Cookie, speichert nichts in deinem Browser und ruft im Hintergrund nichts auf. Es gibt keine Analyse-Dienste und keine Werbung, und nichts wird von anderen Firmen geladen. Selbst die Schriften kommen von unserem eigenen Server.',
    ],
  },
  experiments: {
    heading: 'Was jedes Experiment tut',
    intro:
      'Ein Experiment läuft nur, wenn du seinen Knopf drückst. Der Kasten neben dem Knopf sagt, was der Druck bewirkt. Hier stehen dieselben Zeilen für alle acht Schritte.',
    furtherButton: 'Zweiter Knopf, „{label}“:',
  },
  after: [
    {
      heading: 'Was unser Server behält',
      paragraphs: [
        'Unser Server hat keine Datenbank und schreibt nichts über Besucher auf die Festplatte. Was ein Experiment braucht, liegt im Arbeitsspeicher, höchstens 60 Minuten ab dem Moment, in dem es entstanden ist. Ein erneuter Besuch verlängert diese Zeit nicht.',
        'Alles, was von dir stammt, etwa eine Kennung oder der Code eines Bildes, liegt nur als Hash mit Schlüssel vor. Das ist eine unkenntlich gemachte Form des Wertes, erzeugt mit einem Schlüssel, der nur im Arbeitsspeicher existiert und bei jedem Start des Servers neu ist. Der Wert selbst wird nicht aufbewahrt.',
      ],
    },
    {
      heading: 'Was in deinem Browser bleibt',
      paragraphs: [
        'Dein Dossier liegt nur in diesem Tab. Es ist weg, sobald du den Tab schließt.',
        'Manche Experimente legen ein Cookie oder einen gespeicherten Wert in deinem Browser ab, weil genau das die Technik ist, die sie zeigen. Die Liste oben nennt jedes davon. Ihre Cookies verfallen nach höchstens 60 Minuten.',
        'Sobald ein Experiment gelaufen ist, erscheint am Fuß jeder Seite der Knopf „Jetzt alles vergessen“. Er löscht sofort, was die Experimente in deinem Browser gespeichert haben, und die Einträge auf unserem Server.',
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
