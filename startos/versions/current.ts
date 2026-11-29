import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '0.14.6:8',
  releaseNotes: {
    en_US:
      'With Clearnet VPN on and Eclair listening on a port other than 9735, peers can reach it over IPv6 through the tunnel.',
    es_ES:
      'Con la VPN de clearnet activada y Eclair escuchando en un puerto distinto de 9735, los pares pueden conectarse a través del túnel mediante IPv6.',
    de_DE:
      'Bei aktiviertem Clearnet-VPN und einem anderen Eclair-Port als 9735 können Peers Eclair über IPv6 durch den Tunnel erreichen.',
    pl_PL:
      'Gdy Clearnet VPN jest włączony, a Eclair nasłuchuje na porcie innym niż 9735, węzły równorzędne mogą łączyć się z nim przez tunel za pośrednictwem IPv6.',
    fr_FR:
      'Lorsque le VPN clearnet est activé et qu’Eclair écoute sur un port autre que 9735, les pairs peuvent le joindre en IPv6 à travers le tunnel.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
