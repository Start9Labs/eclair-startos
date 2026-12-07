import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.14.8:1',
  releaseNotes: {
    en_US:
      'Pay Invoice now asks you to confirm that you decoded the invoice and checked its amount and destination before it pays. Backups no longer include Eclair’s older daily log files. Requires StartOS 0.4.3 or later.',
    es_ES:
      'Pagar factura ahora le pide confirmar que ha decodificado la factura y comprobado su importe y su destino antes de pagar. Las copias de seguridad ya no incluyen los registros diarios antiguos de Eclair. Requiere StartOS 0.4.3 o posterior.',
    de_DE:
      'Rechnung bezahlen verlangt jetzt vor dem Bezahlen die Bestätigung, dass Sie die Rechnung dekodiert und Betrag und Ziel geprüft haben. Backups enthalten die älteren täglichen Logdateien von Eclair nicht mehr. Erfordert StartOS 0.4.3 oder neuer.',
    pl_PL:
      'Zapłać fakturę prosi teraz przed zapłatą o potwierdzenie, że faktura została zdekodowana, a jej kwota i miejsce docelowe sprawdzone. Kopie zapasowe nie zawierają już starszych dziennych plików logów Eclair. Wymaga StartOS 0.4.3 lub nowszego.',
    fr_FR:
      'Payer une facture vous demande désormais de confirmer que vous avez décodé la facture et vérifié son montant et sa destination avant de payer. Les sauvegardes n’incluent plus les anciens fichiers journaux quotidiens d’Eclair. Nécessite StartOS 0.4.3 ou plus récent.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
