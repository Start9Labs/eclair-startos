import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.14.10:0',
  releaseNotes: {
    en_US: `Updated Eclair to 0.14.10, a security release that hardens Eclair against malicious peers. Upstream strongly recommends updating; existing channels carry over unchanged.

**Security**

- Eclair rejects payments and channel funding amounts from peers that exceed the total supply of bitcoin, and handles extreme payment expiry values safely

[Full upstream release notes](https://github.com/ACINQ/eclair/releases/tag/v0.14.10)`,
    es_ES: `Eclair actualizado a 0.14.10, una versión de seguridad que refuerza Eclair frente a nodos maliciosos. Los desarrolladores recomiendan encarecidamente actualizar; los canales existentes se conservan sin cambios.

**Seguridad**

- Eclair rechaza pagos e importes de financiación de canales de otros nodos que superan el suministro total de bitcoin, y trata de forma segura valores extremos de caducidad de pagos

[Notas completas de la versión](https://github.com/ACINQ/eclair/releases/tag/v0.14.10)`,
    de_DE: `Eclair auf 0.14.10 aktualisiert, ein Sicherheitsrelease, das Eclair gegen bösartige Knoten absichert. Die Entwickler empfehlen das Update ausdrücklich; bestehende Kanäle bleiben unverändert erhalten.

**Sicherheit**

- Eclair weist Zahlungen und Kanalfinanzierungsbeträge anderer Knoten zurück, die die Gesamtmenge an Bitcoin übersteigen, und verarbeitet extreme Ablaufwerte von Zahlungen sicher

[Vollständige Versionshinweise](https://github.com/ACINQ/eclair/releases/tag/v0.14.10)`,
    pl_PL: `Zaktualizowano Eclair do wersji 0.14.10 — wydania bezpieczeństwa, które zabezpiecza Eclair przed złośliwymi węzłami. Twórcy zdecydowanie zalecają aktualizację; istniejące kanały pozostają bez zmian.

**Bezpieczeństwo**

- Eclair odrzuca płatności i kwoty finansowania kanałów od innych węzłów, które przekraczają całkowitą podaż bitcoina, i bezpiecznie obsługuje skrajne wartości wygaśnięcia płatności

[Pełne informacje o wydaniu](https://github.com/ACINQ/eclair/releases/tag/v0.14.10)`,
    fr_FR: `Eclair mis à jour vers 0.14.10, une version de sécurité qui renforce Eclair face aux nœuds malveillants. Les développeurs recommandent vivement la mise à jour ; les canaux existants sont conservés tels quels.

**Sécurité**

- Eclair rejette les paiements et les montants de financement de canaux d’autres nœuds qui dépassent l’offre totale de bitcoin, et traite sans risque les valeurs extrêmes d’expiration des paiements

[Notes de version complètes](https://github.com/ACINQ/eclair/releases/tag/v0.14.10)`,
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
