import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.14.8:0',
  releaseNotes: {
    en_US:
      'Updated Eclair to 0.14.8, a security hardening release that fixes issues a malicious peer could exploit, along with fixes for a crash after restarting with pending payments and for failure reporting on long payment routes. Eclair now requires Bitcoin 32.1 or later: update Bitcoin before updating Eclair. Channels carry over unchanged. Full notes: https://github.com/ACINQ/eclair/releases/tag/v0.14.8',
    es_ES:
      'Eclair actualizado a 0.14.8, una versión de refuerzo de seguridad que corrige problemas que un par malicioso podría explotar, además de correcciones para un fallo tras reiniciar con pagos pendientes y para el informe de errores en rutas de pago largas. Eclair ahora requiere Bitcoin 32.1 o posterior: actualice Bitcoin antes de actualizar Eclair. Los canales se conservan sin cambios. Notas completas: https://github.com/ACINQ/eclair/releases/tag/v0.14.8',
    de_DE:
      'Eclair auf 0.14.8 aktualisiert, ein Sicherheits-Release, das von böswilligen Peers ausnutzbare Schwachstellen behebt, dazu Korrekturen für einen Absturz nach einem Neustart mit ausstehenden Zahlungen und für die Fehlermeldung bei langen Zahlungsrouten. Eclair benötigt jetzt Bitcoin 32.1 oder neuer: Aktualisieren Sie Bitcoin vor dem Eclair-Update. Kanäle bleiben unverändert erhalten. Vollständige Hinweise: https://github.com/ACINQ/eclair/releases/tag/v0.14.8',
    pl_PL:
      'Zaktualizowano Eclair do wersji 0.14.8, wydania wzmacniającego bezpieczeństwo, które usuwa problemy możliwe do wykorzystania przez złośliwy węzeł, a także naprawia awarię po ponownym uruchomieniu z oczekującymi płatnościami oraz raportowanie błędów na długich trasach płatności. Eclair wymaga teraz Bitcoin w wersji 32.1 lub nowszej: zaktualizuj Bitcoin przed aktualizacją Eclair. Kanały pozostają bez zmian. Pełne informacje: https://github.com/ACINQ/eclair/releases/tag/v0.14.8',
    fr_FR:
      'Eclair mis à jour vers 0.14.8, une version de renforcement de la sécurité qui corrige des failles exploitables par un pair malveillant, ainsi qu’un plantage après un redémarrage avec des paiements en attente et le signalement des erreurs sur les longues routes de paiement. Eclair nécessite désormais Bitcoin 32.1 ou plus récent : mettez Bitcoin à jour avant Eclair. Les canaux sont conservés tels quels. Notes complètes : https://github.com/ACINQ/eclair/releases/tag/v0.14.8',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
