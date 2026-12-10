import { ExperimentContent } from '../experiment.model';

export const COOKIE_RESPAWNING_CONTENT_DE = {
  technicalName: 'Cookie-Respawning',
  intro: [
    'Ein Cookie zu löschen hilft nur, wenn die Website ihre Nummer nirgends sonst aufbewahrt.',
    'Hier legt ein Skript zwei Kopien an, und du siehst zu, wie das gelöschte Cookie zurückkommt.',
  ],
  disclosure: [
    'Ein Skript auf dieser Seite legt eine Zufallszahl in einem Cookie ab und kopiert sie an zwei weitere Orte in deinem Browser: in den Speicher und in eine Datenbank für diese Website.',
    'Das Cookie hält 60 Minuten. Dein Browser schickt es bei jeder Anfrage an diese Website mit, und unser Server beachtet es nicht.',
    'Unser Server speichert für diesen Versuch nichts.',
  ],
  outcomes: {
    stored: {
      headline: 'Eine Zahl liegt jetzt an {places} Stellen in deinem Browser.',
      explanation:
        'Eine davon ist das Cookie. Die anderen sind Kopien außerhalb der Cookies. Lösch das Cookie und komm dann noch einmal vorbei.',
    },
    'still-there': {
      headline: 'Das Cookie ist noch da, es musste also nichts zurückkommen.',
      explanation:
        'Lösch das Cookie mit dem Knopf unten und komm dann noch einmal vorbei.',
    },
    'cookie-deleted': {
      headline: 'Das Cookie ist weg. Die Kopien nicht.',
      explanation:
        'Wäre das Cookie alles, was diese Website hat, würdest du jetzt wie ein neuer Besucher aussehen. Komm noch einmal vorbei.',
    },
    'nothing-left': {
      headline: 'Das Cookie ist weg, und es gibt keine Kopie der Zahl mehr.',
      explanation: 'Der nächste Besuch beginnt mit einer neuen Zahl.',
    },
    respawned: {
      headline: 'Das Cookie ist wieder da, mit derselben Zahl.',
      explanation:
        'Das Skript fand kein Cookie, las die Zahl aus {store} und schrieb das Cookie neu. Das Löschen hat nichts geändert.',
    },
    'every-copy-gone': {
      headline: 'Alle Kopien waren weg. Die alte Zahl kam nicht zurück.',
      explanation:
        'Das Skript hatte nichts, woraus es sie wiederherstellen konnte, und hat dir eine neue Zahl gegeben, wie einem neuen Besucher. Alle Daten einer Website zu löschen ist das, was diese Technik stoppt.',
    },
    'no-copies-kept': {
      headline: 'Dein Browser hat das Cookie behalten, aber keine der Kopien.',
      explanation: 'Ein gelöschtes Cookie bliebe hier gelöscht.',
    },
    'nothing-kept': {
      headline: 'Dein Browser hat weder das Cookie noch die Kopien behalten.',
      explanation: 'Ohne sie gibt es nichts, was zurückkommen könnte.',
    },
    'cookie-refused': {
      headline: 'Dein Browser hat das Cookie nicht behalten.',
      explanation:
        'Es gibt nichts zu löschen und zurückzuholen. Der Versuch kann seine Wirkung hier nicht zeigen.',
    },
  },
  followUp:
    'Probier das aus: Lösch in den Einstellungen deines Browsers nur die Cookies dieser Website und komm noch einmal vorbei. Entfern danach alle Daten der Website und komm ein weiteres Mal vorbei.',
  howItWorks: [
    'Ein Cookie ist nur einer von mehreren Orten, an denen eine Seite ein paar Zeichen in deinem Browser aufbewahren kann. Dieses Skript schreibt dieselbe Zufallszahl an drei davon: in ein Cookie, in den Speicher für diese Website und in eine kleine Datenbank für diese Website.',
    'Bei jedem Besuch sucht es zuerst das Cookie. Fehlt das Cookie, ist aber noch eine Kopie da, schreibt es das Cookie mit der Zahl aus der Kopie neu. Für die Website bist du derselbe Besucher wie vorher.',
    'Der Knopf auf dieser Seite löscht das Cookie und sonst nichts. Das ist es, was „Cookies löschen“ im engen Sinn bedeutet. Die meisten Browser entfernen heute den Speicher und die Datenbanken einer Website zusammen mit ihren Cookies, wenn du ihre Daten löschst. Damit sind alle Kopien auf einmal weg.',
    'Deshalb haben Tracker ihre Kopien an Orte verlegt, die der Browser nicht zusammen mit den Cookies leert: in den Cache, wie in Schritt 6, oder in eine Beschreibung deines Geräts auf ihrem eigenen Server, wie in Schritt 8.',
    'Unsere Kopien zählen nach 60 Minuten nicht mehr, und ein Cookie, das zurückkommt, bekommt nur die Zeit, die noch übrig war. Ein echtes Skript setzt sich keine solche Grenze.',
  ],
  whoUsesIt: [
    {
      statement:
        'Eine Studie der meistbesuchten Websites fand 2014 insgesamt 33 Flash-Cookies, mit denen auf 107 der 10.000 meistbesuchten Websites mehr als 175 gelöschte Cookies zurückgeholt wurden. Sie fand auch zum ersten Mal eine Browser-Datenbank, IndexedDB, als Versteck für die Kopie.',
      sourceIds: ['acar-2014'],
    },
    {
      statement:
        'Eine Studie von 2022 fand, dass 1.150 der 30.000 meistbesuchten Websites Cookies mithilfe eines Browser-Fingerabdrucks zurückholten, einer Beschreibung des Geräts, die sich nicht löschen lässt.',
      sourceIds: ['fouad-2022'],
    },
    {
      statement:
        '2020 begann Safari, alles zu löschen, was die Skripte einer Website gespeichert haben, nicht nur Cookies, und zwar nach sieben Tagen Nutzung, in denen du mit dieser Website nichts gemacht hast. Als Grund nannten die Entwickler, dass Skripte von Cookies auf andere Speicher ausgewichen waren.',
      sourceIds: ['webkit-storage-cap'],
    },
  ],
  protection: [
    'Lösch alle Daten einer Website, nicht nur ihre Cookies. In den meisten Browsern ist das ein einziger Schritt, oft „Cookies und Website-Daten“ genannt.',
    'Ein privates Fenster behält Cookies, Speicher und Datenbanken nur, bis du es schließt.',
    'Kopien, die gar nicht in deinem Browser liegen, etwa ein Fingerabdruck auf dem Server des Trackers, entfernt beides nicht. Der letzte Schritt zeigt diesen Fall.',
  ],
  again: 'Noch einmal vorbeikommen',
  actions: {
    'delete-cookie': {
      label: 'Cookie löschen',
      disclosure:
        'Löscht das Cookie dieses Versuchs aus deinem Browser und sieht nach, ob die Kopien noch da sind. Die Kopien bleiben. Es wird nichts gesendet.',
    },
  },
  labels: {
    tab: 'Cookies dieser Website',
    now: 'Jetzt',
    'on-arrival': 'Bei deiner Ankunft',
    'before-deletion': 'Vor dem Löschen',
    'after-deletion': 'Nach dem Löschen',
    'after-respawning': 'Nach dem Besuch',
    empty: 'leer',
    copies: 'Kopien liegen in',
    noCopies: 'nirgends',
    storageName: 'Speicher',
    databaseName: 'Datenbank',
    storage: 'dem Speicher deines Browsers',
    database: 'einer Datenbank in deinem Browser',
  },
} satisfies ExperimentContent;
