import { ExperimentContent } from '../experiment.model';

export const REQUEST_DATA_CONTENT_DE = {
  technicalName: 'IP-Adresse und Anfrage-Header',
  intro: [
    'Damit du eine Seite siehst, muss dein Browser einen Server danach fragen.',
    'Schon diese Frage enthält deine Adresse im Internet, deinen Browser, dein System und deine Sprachen.',
  ],
  disclosure: [
    'Dein Browser stellt unserem Server eine Frage, und der Server antwortet mit dem, was er aus dieser Anfrage lesen konnte.',
  ],
  outcomes: {
    'request-read': {
      headline: 'Das hat uns eine einzige Anfrage verraten.',
      explanation: 'Jede Website, die du öffnest, bekommt dasselbe.',
    },
  },
  followUp:
    'Ein VPN, Tor oder ein Relay-Dienst ändert die Adresse und den Standort, die eine Website sieht. Der Rest bleibt gleich.',
  howItWorks: [
    'Jede Anfrage kommt von deiner Internetadresse, der IP-Adresse, damit die Antwort den Weg zurück findet. Aus dieser Adresse kann eine Website ungefähr ablesen, wo du bist und über welche Firma du im Netz bist. Wir schlagen das in einer Datei auf unserem eigenen Server nach, deine Adresse geht also an niemanden weiter.',
    'Mit jeder Anfrage schickt dein Browser außerdem ein paar Zeilen über sich selbst mit, die Header. Eine nennt deinen Browser und dein System. Eine andere zählt die Sprachen auf, die du bevorzugst.',
    'Dafür braucht es kein Cookie, kein Skript und keine Einwilligung. Es kommt mit der allerersten Anfrage an, bevor auf der Seite irgendetwas gelaufen ist.',
    'Für sich allein machen dich diese Angaben selten eindeutig. Zusammen mit anderen grenzen sie ein, wer du bist. Das zeigen die späteren Schritte im Labor.',
  ],
  whoUsesIt: [
    {
      statement:
        'Google Analytics, ein Statistikdienst, der in viele Websites eingebaut ist, gibt an, aus der IP-Adresse jedes Besuchers Land und Stadt zu bestimmen und die Adresse danach zu verwerfen.',
      sourceIds: ['analytics-regional-data'],
    },
    {
      statement:
        'Chrome schickt seit 2022 eine kürzere Beschreibung von sich selbst. Als Grund nennt Google, dass sich ein Browser an der vollständigen Zeile wiedererkennen lässt, ohne dass etwas auf ihm gespeichert wird.',
      sourceIds: ['chrome-user-agent-reduction'],
    },
  ],
  protection: [
    'Abschalten lässt sich das nicht. Ohne Adresse käme keine Antwort bei dir an.',
    'Ein VPN, der Tor Browser oder ein Relay-Dienst wie iCloud Privat-Relay stellt eine andere Adresse vor deine. Die Website sieht dann diese Adresse und deren Standort.',
    'Browser und System lassen sich schwerer verbergen. Mit einem verbreiteten Browser in der Standardeinstellung siehst du aus wie viele andere.',
  ],
  labels: {
    tab: 'Aus einer Anfrage',
    userAgent: 'Die ganze Zeile, die dein Browser über sich geschickt hat',
    privacySignal:
      'Dein Browser hat außerdem das Signal Global Privacy Control gesendet, die Bitte, deine Daten nicht zu verkaufen oder weiterzugeben.',
    credit: 'Standortdaten:',
  },
} satisfies ExperimentContent;
