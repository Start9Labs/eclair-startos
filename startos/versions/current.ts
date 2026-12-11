import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.14.8:2',
  releaseNotes: {
    en_US:
      'Pay Invoice now asks you to confirm that you decoded the invoice and checked its amount and destination before it pays. Backups no longer include Eclair’s older daily log files. Channel Database Copy keeps a continuous copy of the channel database on another drive or a network share, and Restore Channel Database restores from it.',
    es_ES:
      'Pagar factura ahora le pide confirmar que ha decodificado la factura y comprobado su importe y su destino antes de pagar. Las copias de seguridad ya no incluyen los registros diarios antiguos de Eclair. Copia de la base de datos de canales mantiene una copia continua de la base de datos de canales en otra unidad o en un recurso compartido de red, y Restaurar base de datos de canales restaura desde ella.',
    de_DE:
      'Rechnung bezahlen verlangt jetzt vor dem Bezahlen die Bestätigung, dass Sie die Rechnung dekodiert und Betrag und Ziel geprüft haben. Backups enthalten die älteren täglichen Logdateien von Eclair nicht mehr. Kopie der Kanaldatenbank hält eine fortlaufende Kopie der Kanaldatenbank auf einem anderen Laufwerk oder einer Netzwerkfreigabe, und Kanaldatenbank wiederherstellen stellt daraus wieder her.',
    pl_PL:
      'Zapłać fakturę prosi teraz przed zapłatą o potwierdzenie, że faktura została zdekodowana, a jej kwota i miejsce docelowe sprawdzone. Kopie zapasowe nie zawierają już starszych dziennych plików logów Eclair. Kopia bazy danych kanałów utrzymuje ciągłą kopię bazy danych kanałów na innym dysku lub udziale sieciowym, a Przywróć bazę danych kanałów przywraca z niej dane.',
    fr_FR:
      'Payer une facture vous demande désormais de confirmer que vous avez décodé la facture et vérifié son montant et sa destination avant de payer. Les sauvegardes n’incluent plus les anciens fichiers journaux quotidiens d’Eclair. Copie de la base de données des canaux conserve une copie continue de la base de données des canaux sur un autre disque ou un partage réseau, et Restaurer la base de données des canaux restaure à partir de celle-ci.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
