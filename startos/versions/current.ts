import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.14.9:1',
  releaseNotes: {
    en_US: `Updated Eclair to 0.14.9, a security release that hardens Eclair against malicious peers. Upstream strongly recommends updating; existing channels carry over unchanged.

**Security**

- Eclair rejects malformed messages from peers that could disrupt channels, closing transactions and BOLT 12 offer payments

**Features**

- Pay Invoice asks you to confirm that you decoded the invoice and checked its amount and destination before it pays
- Channel Database Copy keeps a continuous copy of the channel database on another drive or a network share, and Restore Channel Database restores from it

**Fixes**

- Backups no longer include Eclair’s older daily log files
- Restore Channel Database offers only volumes that are not on the server’s data drive

[Full upstream release notes](https://github.com/ACINQ/eclair/releases/tag/v0.14.9)`,
    es_ES: `Eclair actualizado a 0.14.9, una versión de seguridad que refuerza Eclair frente a nodos maliciosos. Los desarrolladores recomiendan encarecidamente actualizar; los canales existentes se conservan sin cambios.

**Seguridad**

- Eclair rechaza mensajes malformados de otros nodos que podían perturbar canales, transacciones de cierre y pagos de ofertas BOLT 12

**Funciones**

- Pagar factura le pide confirmar que ha decodificado la factura y comprobado su importe y su destino antes de pagar
- Copia de la base de datos de canales mantiene una copia continua de la base de datos de canales en otra unidad o en un recurso compartido de red, y Restaurar base de datos de canales restaura desde ella

**Correcciones**

- Las copias de seguridad ya no incluyen los registros diarios antiguos de Eclair
- Restaurar base de datos de canales solo ofrece volúmenes que no están en la unidad de datos del servidor

[Notas completas de la versión](https://github.com/ACINQ/eclair/releases/tag/v0.14.9)`,
    de_DE: `Eclair auf 0.14.9 aktualisiert, ein Sicherheitsrelease, das Eclair gegen bösartige Knoten absichert. Die Entwickler empfehlen das Update ausdrücklich; bestehende Kanäle bleiben unverändert erhalten.

**Sicherheit**

- Eclair weist fehlerhafte Nachrichten anderer Knoten zurück, die Kanäle, Schließungstransaktionen und Zahlungen an BOLT-12-Angebote stören konnten

**Funktionen**

- Rechnung bezahlen verlangt vor dem Bezahlen die Bestätigung, dass Sie die Rechnung dekodiert und Betrag und Ziel geprüft haben
- Kopie der Kanaldatenbank hält eine fortlaufende Kopie der Kanaldatenbank auf einem anderen Laufwerk oder einer Netzwerkfreigabe, und Kanaldatenbank wiederherstellen stellt daraus wieder her

**Fehlerbehebungen**

- Backups enthalten die älteren täglichen Logdateien von Eclair nicht mehr
- Kanaldatenbank wiederherstellen bietet nur Volumes an, die nicht auf dem Datenlaufwerk des Servers liegen

[Vollständige Versionshinweise](https://github.com/ACINQ/eclair/releases/tag/v0.14.9)`,
    pl_PL: `Zaktualizowano Eclair do wersji 0.14.9 — wydania bezpieczeństwa, które zabezpiecza Eclair przed złośliwymi węzłami. Twórcy zdecydowanie zalecają aktualizację; istniejące kanały pozostają bez zmian.

**Bezpieczeństwo**

- Eclair odrzuca błędne wiadomości od innych węzłów, które mogły zakłócać kanały, transakcje zamykające i płatności za oferty BOLT 12

**Funkcje**

- Zapłać fakturę prosi przed zapłatą o potwierdzenie, że faktura została zdekodowana, a jej kwota i miejsce docelowe sprawdzone
- Kopia bazy danych kanałów utrzymuje ciągłą kopię bazy danych kanałów na innym dysku lub udziale sieciowym, a Przywróć bazę danych kanałów przywraca z niej dane

**Poprawki**

- Kopie zapasowe nie zawierają już starszych dziennych plików logów Eclair
- Przywróć bazę danych kanałów oferuje tylko woluminy, które nie znajdują się na dysku danych serwera

[Pełne informacje o wydaniu](https://github.com/ACINQ/eclair/releases/tag/v0.14.9)`,
    fr_FR: `Eclair mis à jour vers 0.14.9, une version de sécurité qui renforce Eclair face aux nœuds malveillants. Les développeurs recommandent vivement la mise à jour ; les canaux existants sont conservés tels quels.

**Sécurité**

- Eclair rejette les messages malformés d’autres nœuds qui pouvaient perturber les canaux, les transactions de fermeture et les paiements d’offres BOLT 12

**Fonctionnalités**

- Payer une facture vous demande de confirmer que vous avez décodé la facture et vérifié son montant et sa destination avant de payer
- Copie de la base de données des canaux conserve une copie continue de la base de données des canaux sur un autre disque ou un partage réseau, et Restaurer la base de données des canaux restaure à partir de celle-ci

**Corrections**

- Les sauvegardes n’incluent plus les anciens fichiers journaux quotidiens d’Eclair
- Restaurer la base de données des canaux ne propose que les volumes qui ne sont pas sur le disque de données du serveur

[Notes de version complètes](https://github.com/ACINQ/eclair/releases/tag/v0.14.9)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
