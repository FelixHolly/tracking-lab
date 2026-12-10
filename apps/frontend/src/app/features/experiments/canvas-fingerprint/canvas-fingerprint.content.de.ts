import { ExperimentContent } from '../experiment.model';

export const CANVAS_FINGERPRINT_CONTENT_DE = {
  technicalName: 'Canvas-Fingerprinting',
  intro: [
    'Eine Webseite kann deinen Browser bitten, ein Bild zu zeichnen, und sich dann das Ergebnis ansehen.',
    'Geräte zeichnen ein wenig unterschiedlich, deshalb kann das Bild deins verraten, ohne dass etwas darauf gespeichert wird.',
  ],
  disclosure: [
    'Dein Browser zeichnet ein kleines Bild, das du nicht siehst. Die Seite liest es aus und macht daraus einen kurzen Code.',
    'Gesendet und gespeichert wird erst etwas, wenn du den zweiten Knopf drückst.',
    'Der zweite Knopf schickt den Code und eine Zufallszahl für diesen Tab an unseren Server. Der merkt sich von beidem je einen Hash und zählt, wie oft er das Bild gesehen hat. An der Zahl erkennt er, welche Anfragen aus diesem Tab stammen und welche aus einem anderen Fenster. Sie wird bei diesem Knopfdruck gewählt und mit deinem Dossier in diesem Tab aufbewahrt.',
  ],
  outcomes: {
    drawn: {
      headline:
        'Dein Browser hat dieses Bild gezeichnet und die Seite hat es ausgelesen.',
      explanation:
        'Gesendet wurde nichts. Geräte zeichnen unterschiedlich, deshalb kann das Bild wie eine Nummer wirken. Frag unseren Server, ob er deins kennt.',
    },
    'changes-every-read': {
      headline:
        'Dein Browser hat bei jedem Auslesen ein anderes Bild geliefert.',
      explanation:
        'Er verändert zufällig und geringfügig, was eine Seite aus einer Zeichnung ausliest. Ein Bild, das sich nie wiederholt, kann dich nicht wiedererkennen.',
    },
    'read-blocked': {
      headline: 'Dein Browser hat die Seite das Bild nicht auslesen lassen.',
      explanation: 'Ohne das Bild gibt es nichts zu vergleichen.',
    },
    recognised: {
      headline:
        'Wiedererkannt. Unser Server hat genau dieses Bild schon gesehen, außerhalb dieses Tabs.',
      explanation:
        'Das warst du in einem anderen Fenster oder jemand, dessen Gerät und Browser genauso zeichnen wie deine. Dafür wurde nichts in deinem Browser gespeichert.',
    },
    'recognised-earlier': {
      headline:
        'In diesem Tab schon einmal wiedererkannt. Dieses Mal hat unser Server das Bild nur aus diesem Tab gesehen.',
      explanation:
        'Die andere Sichtung ist inzwischen abgelaufen oder wurde im anderen Fenster vergessen. Einmal wiedererkannt zu werden genügt als Beweis: Dieses Bild kann als Nummer für dein Gerät dienen.',
    },
    'only-this-tab': {
      headline:
        'Nicht wiedererkannt. Unser Server hat dieses Bild in der letzten Stunde nur aus diesem Tab gesehen.',
      explanation:
        'Öffne diese Seite in einem privaten Fenster und frag dort noch einmal. Wirst du dort erkannt, verrät dich das Bild. Wenn nicht, zeichnet dein Browser in jeder Sitzung ein anderes Bild, und das schützt dich.',
    },
  },
  followUp:
    'Probier das aus: Frag aus einem privaten Fenster und aus einem anderen Browser auf demselben Gerät.',
  howItWorks: [
    'Das Skript gibt deinem Browser eine kurze Liste von Zeichenbefehlen: zwei Zeilen Text in zwei Schriften, ein Emoji, ein Rechteck und drei sich überlappende Kreise. Gezeichnet wird auf einer Fläche, die nie auf die Seite kommt. Du siehst also nichts.',
    'Dann liest das Skript das fertige Bild Punkt für Punkt aus. Welchen Farbton jeder Punkt genau bekommt, hängt von deiner Grafikhardware und ihrem Treiber ab, von den installierten Schriften, davon, wie dein System Emojis zeichnet, und davon, wie es die Kanten von Buchstaben glättet. Die Befehle sind für alle gleich, das Ergebnis nicht.',
    'Aus allen Punkten macht das Skript einen Code aus 64 Zeichen. Zwei Bilder, die sich in einem einzigen Punkt unterscheiden, ergeben zwei völlig verschiedene Codes. Dieser Code ist der Fingerabdruck.',
    'Die Technik schreibt nichts in deinen Browser. Es gibt kein Cookie zu löschen und keinen Speicher zu leeren. Die Website muss deinen Browser nur noch einmal zeichnen lassen.',
    'Das Bild allein hebt oft keine einzelne Person heraus: Zwei Telefone desselben Modells mit derselben Software zeichnen dasselbe Bild. Tracker verbinden es deshalb mit vielen weiteren Merkmalen, etwa der Bildschirmgröße, der Zeitzone und der Liste der Schriften.',
    'Ein echter Tracker braucht nur den Code. Unser Server behält davon einen Hash und einen Zähler für höchstens 60 Minuten. Damit dieser Tab sich nicht selbst wiedererkennt, schickt er eine Zufallszahl mit, die ebenfalls nur als Hash aufbewahrt wird. Wenn du alles vergessen lässt, zieht der Server ab, was dieser Tab gesendet hat.',
  ],
  whoUsesIt: [
    {
      statement:
        'Forscher beschrieben 2012, wie eine Webseite ein Gerät wiedererkennen kann, indem sie auf einer Zeichenfläche zeichnet und das Ergebnis ausliest.',
      sourceIds: ['mowery-2012'],
    },
    {
      statement:
        'Eine Studie fand 2014 Skripte, die das taten, auf mehr als 5 Prozent der 100.000 meistbesuchten Websites. Sie erklärt, dass derselbe Text je nach Betriebssystem, Schriften, Grafikkarte, Treiber und Browser unterschiedlich gezeichnet wird.',
      sourceIds: ['acar-2014'],
    },
    {
      statement:
        'Eine Messung der eine Million meistbesuchten Websites im Januar 2016 fand Canvas-Fingerprinting auf 14.371 davon, ausgelöst von Skripten aus etwa 400 verschiedenen Domains.',
      sourceIds: ['englehardt-2016'],
    },
    {
      statement:
        'Eine Erhebung von 2024 fand die am weitesten verbreitete Fingerprinting-Bibliothek auf 0,57 Prozent aller untersuchten Websites.',
      sourceIds: ['almanac-2024-privacy'],
    },
    {
      statement:
        'Brave kündigte 2020 an, das, was eine Seite aus einer Zeichenfläche ausliest, zufällig leicht zu verändern: Verschiedene Websites bekommen verschiedene Werte, und dieselbe Website bekommt in der nächsten Sitzung andere.',
      sourceIds: ['brave-2020'],
    },
    {
      statement:
        'Safari versieht die Punkte, die eine Seite auf eine Zeichenfläche gezeichnet hat, mit winzigem Rauschen. 2024 war das Teil des privaten Surfens und ließ sich für das gesamte Surfen einschalten.',
      sourceIds: ['webkit-private-browsing'],
    },
  ],
  protection: [
    'Einen Fingerabdruck kannst du nicht löschen, denn er liegt nicht auf deinem Gerät. Was hilft, ist ein Browser, der das Bild unbrauchbar macht.',
    'Manche Browser verändern das Bild leicht, und zwar für jede Website und jede Sitzung anders. Innerhalb eines Besuchs bleibt es gleich. Deshalb kann diese Seite den Unterschied nur zeigen, wenn du aus einem neuen privaten Fenster noch einmal fragst.',
    'Auch das Blockieren der Skripte bekannter Tracker hilft, denn ein Skript, das nicht läuft, kann keine Zeichnung verlangen.',
  ],
  again: 'Noch einmal zeichnen',
  actions: {
    recognise: {
      label: 'Bin ich wiederzuerkennen?',
      disclosure:
        'Schickt den Code deines Bildes und eine Zufallszahl für diesen Tab an unseren Server. Er behält von beidem je einen Hash für höchstens 60 Minuten und sagt dir, ob er dasselbe Bild schon von woanders gesehen hat. Die Zahl wird mit deinem Dossier in diesem Tab aufbewahrt.',
    },
  },
  labels: {
    tab: 'Canvas-Bild',
    imageAlt:
      'Das Testbild, wie dein Browser es gezeichnet hat: zwei Zeilen Text, ein Emoji, ein orangefarbenes Rechteck und drei sich überlappende Kreise.',
    code: 'Kurzform des Codes',
    secondRead: 'Zweites Auslesen',
    seenElsewhere: 'In der letzten Stunde von woanders gesehen',
    seenFromThisTab: 'Aus diesem Tab gesendet',
  },
} satisfies ExperimentContent;
