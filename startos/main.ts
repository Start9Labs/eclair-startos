import { FileHelper } from '@start9labs/start-sdk'
import { manifest as bitcoinManifest } from 'bitcoin-core-startos/startos/manifest'
import { rpcVolumeId } from 'bitcoin-core-startos/startos/utils'
import { createHash } from 'node:crypto'
import { eclairConf } from './fileModels/eclair.conf'
import { storeJson } from './fileModels/store.json'
import { vpnConfFile } from './fileModels/vpn.conf'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  BlockchainInfo,
  GetInfo,
  apiPort,
  bitcoindCookie,
  bitcoindMnt,
  bitcoindRpc,
  bitcoindWallet,
  callBitcoind,
  dataDir,
  dbCopyCapable,
  dbCopyCheckingScript,
  dbCopyMountpoint,
  dbCopyScript,
  dbCopySource,
  dbCopyState,
  dbCopyStatus,
  dbCopyUnavailableScript,
  getBitcoindBundle,
  apiPasswordFile,
  mainMounts,
  isOnion,
  peerPorts,
  peerPublicAddresses,
  sleep,
} from './utils'
import {
  handshakeStaleMs,
  parseWireguardConfig,
  renderWgQuick,
  vpnDownScript,
  vpnIface,
  vpnUpScript,
} from './vpn'
import { mkdir, rename, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'

export const main = sdk.setupMain(async ({ effects }) => {
  const bitcoind = await getBitcoindBundle(effects)
  await eclairConf.merge(effects, bitcoind, { allowWriteAfterConst: true })

  const conf = await eclairConf.read().const(effects)
  if (!conf?.['api.password']) {
    throw new Error(
      'No API password set — run the Set API Password action to start Eclair',
    )
  }
  await mkdir(dirname(apiPasswordFile), { recursive: true })
  await writeFile(`${apiPasswordFile}.tmp`, conf['api.password'])
  await rename(`${apiPasswordFile}.tmp`, apiPasswordFile)

  // Distinguishes a Peer interface with no external address from one whose
  // addresses eclair cannot announce, and whether a Tor address pins the port.
  const peerAddresses = await peerPublicAddresses(effects)

  // A Tor address the backup had that has not come back yet also pins it.
  const peerOnionRemembered = await storeJson
    .read((s) => s.peerOnion)
    .const(effects)

  // What eclair will actually listen on and announce, as written by watchHosts.
  const peerPort = conf['server.port']

  const maxHeapMib =
    (await storeJson.read((s) => s.maxHeapMib).const(effects)) ?? 1024

  const clearnetVpn = await storeJson.read((s) => s.clearnetVpn).const(effects)
  const dbCopy = await storeJson.read((s) => s.dbCopy).const(effects)
  const dbCopySub =
    dbCopy &&
    sdk.SubContainer.of(
      effects,
      { imageId: 'eclair' },
      sdk.Mounts.of().mountVolume({
        volume: sdk.volumes.main,
        subpath: null,
        mountpoint: '/src',
        readonly: true,
      }),
      'db-copy-sub',
    )
  const vpn = clearnetVpn && parseWireguardConfig(clearnetVpn.config)
  if (vpn && 'error' in vpn) {
    throw new Error(`invalid clearnet VPN configuration: ${vpn.error}`)
  }
  if (vpn) {
    await mkdir(sdk.volumes.main.subpath('./vpn'), { recursive: true })
    await vpnConfFile.write(effects, renderWgQuick(vpn.config, peerPort))
  } else {
    await rm(sdk.volumes.main.subpath(`./vpn/${vpnIface}.conf`), {
      force: true,
    })
  }

  const eclairSub = sdk.SubContainer.of(
    effects,
    { imageId: 'eclair' },
    mainMounts.mountDependency<typeof bitcoinManifest>({
      dependencyId: 'bitcoind',
      volumeId: rpcVolumeId,
      mountpoint: bitcoindMnt,
      subpath: null,
      readonly: true,
    }),
    'eclair-sub',
  )

  // Eclair reads the cookie once at startup, so a rotation has to re-run main.
  // An absent cookie means bitcoind is down; treating that as a removal would
  // restart Eclair while its backend is already gone.
  const cookiePath = `${await eclairSub.rootfs}${bitcoindCookie}`
  await FileHelper.string(cookiePath)
    .read(
      (cookie) => cookie,
      (prev, next) => next === null || prev === next,
    )
    .const(effects)

  let vpnHealthConfig = JSON.stringify({
    config: clearnetVpn?.config ?? null,
    peerPort,
  })
  let vpnNoHandshakeSince = Date.now()
  const vpnConfigHash = createHash('sha256')
    .update(vpnHealthConfig)
    .digest('hex')

  return sdk.Daemons.of(effects)
    .addOneshot('bitcoind-wallet', {
      subcontainer: null,
      exec: {
        fn: async () => {
          const rpc = await bitcoindRpc(effects, cookiePath)
          if (!rpc) throw new Error('Bitcoin is not reachable')

          const loaded = await callBitcoind<string[]>(rpc, 'listwallets', [])
          if (loaded.error) throw new Error(loaded.error.message)
          if (loaded.result.includes(bitcoindWallet)) return null

          const load = await callBitcoind(rpc, 'loadwallet', [
            bitcoindWallet,
            true,
          ])
          // -35 is "already loaded", which listwallets can miss under a race.
          if (!load.error || load.error.code === -35) return null

          const create = await callBitcoind(rpc, 'createwallet', {
            wallet_name: bitcoindWallet,
            load_on_startup: true,
          })
          if (create.error) throw new Error(create.error.message)
          return null
        },
      },
      requires: [],
    })
    .addOneshot('bitcoind-synced', {
      subcontainer: null,
      exec: {
        fn: async (_, abort) => {
          while (!abort.aborted) {
            const rpc = await bitcoindRpc(effects, cookiePath)
            const info = rpc
              ? await callBitcoind<BlockchainInfo>(
                  rpc,
                  'getblockchaininfo',
                  [],
                ).catch(() => null)
              : null

            if (
              info?.result &&
              !info.result.initialblockdownload &&
              info.result.verificationprogress > 0.999 &&
              info.result.headers - info.result.blocks <= 1
            ) {
              return null
            }
            await sleep(30_000)
          }
          return null
        },
      },
      requires: ['bitcoind-wallet'],
    })
    .addOneshot('vpn', {
      subcontainer: eclairSub,
      exec: {
        command: ['sh', '-c', vpn ? vpnUpScript : vpnDownScript],
        env: { STARTOS_VPN_CONFIG_HASH: vpnConfigHash },
      },
      requires: [],
    })
    .addDaemon('eclair', {
      subcontainer: eclairSub,
      exec: {
        command: [
          '/app/eclair-node/bin/eclair-node.sh',
          `-Declair.datadir=${dataDir}`,
        ],
        env: {
          JAVA_OPTS: `-Xmx${maxHeapMib}m -Declair.printToConsole=true -XX:-UseBASE64Intrinsics`,
        },
      },
      ready: {
        display: i18n('Eclair'),
        fn: async (signal) => {
          const res = await fetch(`http://127.0.0.1:${apiPort}/getinfo`, {
            method: 'POST',
            signal,
            headers: {
              Authorization: `Basic ${Buffer.from(
                `:${conf['api.password']}`,
              ).toString('base64')}`,
            },
          }).catch(() => null)

          if (!res?.ok) {
            return {
              message: i18n('Eclair is starting'),
              result: 'starting' as const,
            }
          }

          const info = (await res.json()) as GetInfo
          return {
            message: i18n('Eclair is running at block ${height}', {
              height: String(info.blockHeight),
            }),
            result: 'success' as const,
          }
        },
      },
      requires: ['bitcoind-synced', 'vpn'],
    })
    .addDaemon('db-copy', () =>
      dbCopy && dbCopySub
        ? {
            subcontainer: dbCopySub,
            exec: {
              fn: async (sub, signal) => {
                await sub.execFail(['sh', '-c', dbCopyCheckingScript], {
                  abort: signal,
                })
                // A revoked grant rejects; the health check names it.
                const mounted = await sub
                  .tryMountSharedVolume({
                    id: dbCopy.volumeId,
                    mountpoint: dbCopyMountpoint,
                    readonly: false,
                  })
                  .catch(() => ({ kind: 'unavailable' as const }))
                // Exiting makes StartOS restart the daemon, which retries the mount.
                return mounted.kind === 'unavailable'
                  ? { command: ['sh', '-c', dbCopyUnavailableScript] }
                  : {
                      command: ['sh', '-c', dbCopyScript],
                      env: { NODE_ID: dbCopy.nodeId },
                    }
              },
            },
            ready: {
              display: null,
              fn: () => ({ result: 'success' as const, message: null }),
            },
            requires: [],
          }
        : null,
    )
    .addHealthCheck('db-copy-status', () =>
      dbCopy && dbCopySub
        ? {
            ready: {
              display: i18n('Channel Database Copy'),
              gracePeriod: 0,
              fn: async (signal) => {
                const volume = (
                  await sdk.getSharedVolumes(effects).once()
                ).find((v) => v.id === dbCopy.volumeId)
                if (!volume || !dbCopyCapable(volume)) {
                  return {
                    result: 'failure' as const,
                    message: i18n(
                      "The volume chosen in Channel Database Copy is no longer granted with read and write access, or is on the server's data drive. Choose another volume, or turn the copy off.",
                    ),
                  }
                }
                const read = (command: string[]) =>
                  dbCopySub
                    .exec(command, { timeout: 10_000, abort: signal })
                    .then((r) => ({
                      exitCode: r.exitCode,
                      out: String(r.stdout).trim(),
                    }))
                const deadline = 15 * 60
                const state = await read(['cat', dbCopyState])
                const [status, seen, ...copiedParts] = state.out.split(' ')
                const now = Date.now() / 1000
                if (
                  state.exitCode !== 0 ||
                  !(now - Number(seen) <= deadline) ||
                  volume.availability === 'unavailable' ||
                  (status !== dbCopyStatus.checking &&
                    status !== dbCopyStatus.up)
                ) {
                  return {
                    result: 'failure' as const,
                    message: i18n(
                      'The copy on ${volume} cannot be reached. Check that its drive or network share is available.',
                      { volume: volume.name },
                    ),
                  }
                }
                const copying = {
                  result: 'loading' as const,
                  message: i18n('Copying the latest snapshot to ${volume}', {
                    volume: volume.name,
                  }),
                }
                if (status === dbCopyStatus.checking) return copying
                const src = await read(['stat', '-c', '%Y|%y', dbCopySource])
                if (src.exitCode !== 0) {
                  const exists = await read(['test', '-e', dbCopySource])
                  if (exists.exitCode === 1) {
                    return {
                      result: 'success' as const,
                      message: i18n(
                        'Waiting for the first channel database snapshot. Eclair writes one after a channel changes.',
                      ),
                    }
                  }
                  throw new Error(`cannot read ${dbCopySource}`)
                }
                const [epoch, mtime] = src.out.split('|')
                if (copiedParts.join(' ') !== mtime) {
                  return now - Number(epoch) > deadline
                    ? {
                        result: 'failure' as const,
                        message: i18n(
                          "The copy on ${volume} is behind Eclair's latest channel database snapshot. Check that its drive or network share is available and has free space.",
                          { volume: volume.name },
                        ),
                      }
                    : copying
                }
                return {
                  result: 'success' as const,
                  message:
                    volume.kind === 'network'
                      ? i18n(
                          'Up to date on the mounted network share. Restart Eclair after editing the share source.',
                        )
                      : i18n('Up to date on ${volume}', {
                          volume: volume.name,
                        }),
                }
              },
            },
            requires: [],
          }
        : null,
    )
    .addHealthCheck('vpn-tunnel', () =>
      vpn
        ? {
            ready: {
              display: i18n('Clearnet VPN'),
              trigger: sdk.trigger.statusTrigger(30_000, {
                starting: 5_000,
                failure: 30_000,
              }),
              fn: async (signal) => {
                const currentConfig = JSON.stringify(
                  (await storeJson
                    .read((s) => ({
                      config: s.clearnetVpn?.config ?? null,
                      peerPort: s.peerPort,
                    }))
                    .once()) ?? { config: null, peerPort: null },
                )
                if (currentConfig !== vpnHealthConfig) {
                  vpnHealthConfig = currentConfig
                  vpnNoHandshakeSince = Date.now()
                }
                const noHandshake = () => {
                  const ageMs = Date.now() - vpnNoHandshakeSince
                  return ageMs > handshakeStaleMs
                    ? {
                        result: 'failure' as const,
                        message: i18n(
                          'No WireGuard handshake for ${minutes} minutes. Clearnet traffic is held until the tunnel returns, not sent over your ISP connection.',
                          { minutes: String(Math.floor(ageMs / 60_000)) },
                        ),
                      }
                    : {
                        result: 'starting' as const,
                        message: i18n(
                          'Waiting for the first WireGuard handshake.',
                        ),
                      }
                }
                let res
                try {
                  res = await eclairSub.exec(
                    ['wg', 'show', vpnIface, 'latest-handshakes'],
                    { timeout: 10_000, abort: signal },
                  )
                } catch {
                  return noHandshake()
                }
                if (res.exitCode !== 0) return noHandshake()
                const epoch = Number(
                  String(res.stdout).trim().split(/\s+/)[1] ?? 0,
                )
                if (!epoch) return noHandshake()
                const ageMs = Date.now() - epoch * 1000
                if (ageMs > handshakeStaleMs) {
                  return {
                    result: 'failure',
                    message: i18n(
                      'No WireGuard handshake for ${minutes} minutes. Clearnet traffic is held until the tunnel returns, not sent over your ISP connection.',
                      { minutes: String(Math.floor(ageMs / 60_000)) },
                    ),
                  }
                }
                return {
                  result: 'success',
                  message: i18n('Tunnel up; last handshake ${seconds}s ago.', {
                    seconds: String(Math.floor(ageMs / 1000)),
                  }),
                }
              },
            },
            requires: ['vpn'],
          }
        : null,
    )
    .addHealthCheck('reachability', () => {
      const display = i18n('Node Reachability')
      // The result only changes when main restarts, so check once.
      const gracePeriod = 0
      const trigger = sdk.trigger.onceTrigger

      // Clearnet addresses eclair cannot announce: reachable on a port other
      // than the one it listens on. Onions are left out — Tor fixes an onion's
      // port to the one it was created against, so it either matches or is the
      // reason the port did not move, and which of those decides the message.
      const stranded = peerAddresses.filter(
        (a) => !isOnion(a) && a.port != null && a.port !== peerPort,
      )
      if (stranded.length) {
        const [first] = stranded
        const params = {
          listening: String(peerPort),
          assigned: String(first.port),
          address: `${first.hostname}:${first.port}`,
        }
        // Not 'disabled': the user added a public address and it is not
        // working. 'disabled' means the check does not apply.
        const message = peerAddresses.some(isOnion)
          ? i18n(
              'Another service on this server holds port ${listening}, so StartOS assigned this interface external port ${assigned} and ${address} is not announced. Eclair keeps its port because your Tor address depends on it. To be reachable over clearnet, remove the Tor address from the Peer interface, wait for Eclair to move to a free port, then add a Tor address back — it will be a new .onion address.',
              params,
            )
          : peerOnionRemembered
            ? i18n(
                'StartOS assigned this interface external port ${assigned}, but Eclair listens on and announces port ${listening}, so ${address} is not announced. Eclair is keeping its port for the Tor address in its backup. Restore Tor from the same backup to bring that address back, or restart the server to let Eclair move to a free port.',
                params,
              )
            : i18n(
                'StartOS assigned this interface external port ${assigned}, but Eclair listens on and announces port ${listening}, so ${address} is not announced. If this persists, StartOS refused Eclair every port it can use (${ports}). Add a Tor address to the Peer interface to be reachable.',
                { ...params, ports: peerPorts.join(', ') },
              )
        return {
          ready: {
            display,
            gracePeriod,
            trigger,
            fn: () => ({ result: 'failure' as const, message }),
          },
          requires: ['eclair'],
        }
      }

      // Reachable somewhere. Nothing to report.
      if (conf['server.public-ips'].length) return null

      return {
        ready: {
          display,
          gracePeriod,
          trigger,
          fn: () => ({
            result: 'disabled' as const,
            message: i18n(
              'Your node can open channels with other nodes, but they cannot open one with you. Enable a Tor address, a public domain, or a public IP on the Peer interface to be reachable.',
            ),
          }),
        },
        requires: ['eclair'],
      }
    })
})
