import { SOURCE_URL } from '../../core/config/site';
import { AboutContent } from './about.content';

export const ABOUT_CONTENT_DE = {
  title: 'Über diese Website',
  lead: 'Die meisten haben gehört, dass Websites sie tracken. Gesehen haben es die wenigsten. Tracking Lab führt die Techniken an deinem eigenen Browser vor, eine nach der anderen, und zeigt dir, was jede erfahren hat.',
  sections: [
    {
      heading: 'Warum es sie gibt',
      paragraphs: [
        'Zu lesen, dass ein Cookie dir folgen kann, ist das eine. Zuzusehen, wie eine Nummer mit dir von einer Nachrichtenseite zu einem Shop wandert, ist etwas anderes.',
        'Die Website ist für Menschen geschrieben, die keine Entwickler sind. Jeder Schritt sagt in einfachen Worten, was passiert ist, zeigt den Code dahinter, nennt, wer die Technik einsetzt, und sagt dir, was du dagegen tun kannst. Was gefunden wurde, kommt in dein Dossier. So siehst du, wie sich die Teile zusammenfügen.',
      ],
    },
    {
      heading: 'Eine Tracking-Demo darf nicht tracken',
      paragraphs: [
        'Die Website hält sich an neun Regeln. Jede wird von einem automatischen Test geprüft. Eine Änderung, die eine Regel bricht, besteht die Tests nicht.',
      ],
      numbered: [
        'Bevor du einen Knopf drückst, setzt eine Seite kein Cookie, speichert nichts und kontaktiert im Hintergrund keinen Dienst.',
        'Ein Knopfdruck bewirkt nur, was im Kasten neben dem Knopf steht. Ein zweiter Knopf hat seinen eigenen Kasten.',
        'Über Besucher wird nichts auf die Festplatte geschrieben: keine Datenbank, kein Zugriffsprotokoll.',
        'Im Arbeitsspeicher des Servers liegt alles, was von einem Besucher stammt, nur als Hash mit Schlüssel vor. Der Schlüssel ist bei jedem Start des Servers neu.',
        'Jeder Eintrag auf dem Server wird spätestens 60 Minuten nach seiner Entstehung gelöscht. Ein erneuter Besuch verlängert das nicht.',
        'Keine Besucherdaten gehen an andere: keine Analyse-Dienste, kein Content-Netzwerk, keine Schriftdienste, keine Abfragedienste.',
        '„Jetzt alles vergessen“ löscht die Einträge auf dem Server sofort und entfernt, was die Experimente für diese Website in deinem Browser gespeichert haben.',
        'Der Code, den du siehst, ist der Code, der gelaufen ist. Er wird beim Erstellen der Website aus den Quelldateien gelesen.',
        'Die Nachrichtenseite, der Shop und der Tracker tun nichts für Besucher, die im Labor kein Experiment gestartet haben.',
      ],
    },
    {
      heading: 'Der Code ist öffentlich',
      paragraphs: [
        'Du musst uns nichts davon glauben. Die ganze Website, der Server und die Tests hinter den neun Regeln sind für alle einsehbar.',
      ],
      link: { label: 'Quellcode auf GitHub', url: SOURCE_URL },
    },
    {
      heading: 'Woher die Aussagen stammen',
      paragraphs: [
        'Wenn ein Schritt sagt, wie verbreitet eine Technik ist, nennt er die Quelle und das Datum, an dem sie gelesen wurde. Du findest sie bei jedem Schritt im Abschnitt „Wer das einsetzt“.',
      ],
    },
    {
      heading: 'Standortdaten',
      paragraphs: [
        'Der ungefähre Standort in Schritt 1 stammt aus der freien Datenbank von DB-IP, genutzt unter der Lizenz CC BY 4.0. Die Abfrage läuft gegen eine Datei auf unserem Server. Keine Adresse wird an einen Abfragedienst geschickt.',
      ],
      link: {
        label: 'IP-Geolokalisierung von DB-IP',
        url: 'https://db-ip.com',
      },
    },
  ],
} satisfies AboutContent;
