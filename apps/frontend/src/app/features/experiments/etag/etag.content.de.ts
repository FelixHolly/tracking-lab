import { ExperimentContent } from '../experiment.model';

export const ETAG_CONTENT_DE = {
  technicalName: 'ETag-Tracking',
  intro: [
    'Dein Browser hebt Kopien von Dateien auf, damit Seiten schneller laden.',
    'Ein Server kann in so einer Kopie eine Nummer verstecken und sie bei deinem nächsten Besuch wieder auslesen.',
  ],
  disclosure: [
    'Dein Browser speichert eine kleine Datei mit einer zufälligen Nummer.',
    'Unser Server merkt sich 60 Minuten lang einen Hash dieser Nummer.',
  ],
  outcomes: {
    recognised: {
      headline:
        'Wiedererkannt. Der Server hat diese Nummer {visits}-mal gesehen.',
      explanation: 'Dabei wurde kein Cookie verwendet.',
    },
    'cache-not-reused': {
      headline:
        'Dein Browser hat seine gespeicherte Kopie nicht wiederverwendet.',
      explanation:
        'Ohne die Kopie kann der Server dich auf diesem Weg nicht wiedererkennen.',
    },
  },
  followUp:
    'Probier das aus: Lösch die Cookies dieser Website und prüf noch einmal. Versuch es danach in einem privaten Fenster.',
  howItWorks: [
    'Wenn dein Browser eine Datei speichert, kann der Server ihr ein Etikett mitgeben, das ETag. Eigentlich soll es zeigen, ob sich die Datei geändert hat.',
    'Braucht eine Seite die Datei wieder, schickt dein Browser das Etikett zurück und fragt, ob seine Kopie noch aktuell ist. Unser Server hat deinem Browser ein Etikett gegeben, das sonst niemand hat. Schon die Frage verrät also, wer fragt.',
    'Ein Cookie ist nicht im Spiel, deshalb ändert das Löschen von Cookies nichts. Das Etikett liegt im Cache, dem Ort, an dem dein Browser seine Kopien aufhebt.',
    'Dieses Experiment bleibt auf einer Website. Dich so von Seite zu Seite zu verfolgen, klappt in aktuellen Browsern nicht mehr, weil jede Website inzwischen ihren eigenen Cache bekommt.',
  ],
  whoUsesIt: [
    {
      statement:
        '2011 fanden Forschende bei einer Untersuchung der 100 meistbesuchten Websites ETag-Werte, mit denen gelöschte Kennungen wiederhergestellt wurden.',
      sourceIds: ['ayenson-2011'],
    },
    {
      statement:
        'Chrome führt seit Version 86 vom Oktober 2020 für jede Website einen eigenen Cache und nannte Tracking über den Cache als einen der Gründe.',
      sourceIds: ['chrome-cache-partitioning'],
    },
  ],
  protection: [
    'Lösch auch die zwischengespeicherten Dateien, nicht nur die Cookies. Die meisten Browser bieten beides im selben Dialog an.',
    'Ein privates Fenster beginnt mit leerem Cache und wirft ihn weg, sobald du es schließt.',
    'Gegen die Variante, die dir über mehrere Websites folgt, musst du nichts tun: Aktuelle Browser führen bereits für jede Website einen eigenen Cache.',
  ],
} satisfies ExperimentContent;
