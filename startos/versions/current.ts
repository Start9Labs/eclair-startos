import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.14.7:0',
  releaseNotes: {
    en_US:
      'Updated Eclair to 0.14.7, a security hardening release that fixes issues a malicious peer could exploit, along with bug fixes for splicing, private channels and invoice creation. Channels carry over unchanged. Full notes: https://github.com/ACINQ/eclair/releases/tag/v0.14.7',
    es_ES:
      'Eclair actualizado a 0.14.7, una versión de refuerzo de seguridad que corrige problemas que un par malicioso podría explotar, además de correcciones de errores en splicing, canales privados y creación de facturas. Los canales se conservan sin cambios. Notas completas: https://github.com/ACINQ/eclair/releases/tag/v0.14.7',
    de_DE:
      'Eclair auf 0.14.7 aktualisiert, ein Sicherheits-Release, das von böswilligen Peers ausnutzbare Schwachstellen behebt, dazu Fehlerbehebungen bei Splicing, privaten Kanälen und der Rechnungserstellung. Kanäle bleiben unverändert erhalten. Vollständige Hinweise: https://github.com/ACINQ/eclair/releases/tag/v0.14.7',
    pl_PL:
      'Zaktualizowano Eclair do wersji 0.14.7, wydania wzmacniającego bezpieczeństwo, które usuwa problemy możliwe do wykorzystania przez złośliwy węzeł, a także poprawia błędy w splicingu, kanałach prywatnych i tworzeniu faktur. Kanały pozostają bez zmian. Pełne informacje: https://github.com/ACINQ/eclair/releases/tag/v0.14.7',
    fr_FR:
      'Eclair mis à jour vers 0.14.7, une version de renforcement de la sécurité qui corrige des failles exploitables par un pair malveillant, ainsi que des bugs liés au splicing, aux canaux privés et à la création de factures. Les canaux sont conservés tels quels. Notes complètes : https://github.com/ACINQ/eclair/releases/tag/v0.14.7',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
