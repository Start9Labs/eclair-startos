import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.14.6:8',
  releaseNotes: {
    en_US:
      'Clearnet VPN now preserves symmetric replies for inbound non-peer TCP connections arriving on eth0, adds IPv6 port-redirect parity when Eclair listens on a port other than 9735, and explicitly drops forwarded packets arriving from the VPN tunnel.',
    es_ES:
      'La VPN de clearnet ahora conserva respuestas simétricas para conexiones TCP entrantes que no son de pares en eth0, añade paridad de redirección de puertos en IPv6 cuando Eclair escucha en un puerto distinto de 9735 y descarta explícitamente los paquetes reenviados procedentes del túnel VPN.',
    de_DE:
      'Das Clearnet-VPN leitet Antworten auf eingehende Nicht-Peer-TCP-Verbindungen über eth0 jetzt symmetrisch zurück, ergänzt die IPv6-Portweiterleitung wenn Eclair auf einem anderen Port als 9735 lauscht und verwirft weitergeleitete Pakete aus dem VPN-Tunnel explizit.',
    pl_PL:
      'Clearnet VPN zachowuje teraz symetryczne odpowiedzi dla przychodzących połączeń TCP innych niż peer na eth0, dodaje obsługę przekierowania portów IPv6, gdy Eclair nasłuchuje na porcie innym niż 9735, oraz jawnie odrzuca przekazywane pakiety z tunelu VPN.',
    fr_FR:
      'Le VPN clearnet conserve désormais des réponses symétriques pour les connexions TCP entrantes hors pair arrivant sur eth0, ajoute la parité de redirection de port IPv6 lorsque Eclair écoute sur un port autre que 9735 et rejette explicitement les paquets transférés provenant du tunnel VPN.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
