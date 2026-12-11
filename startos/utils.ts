import { T } from '@start9labs/start-sdk'
import {
  rpcCookieName,
  rpcHostId as btcRpcHostId,
  rpcPort as btcRpcPort,
  zmqHostId as btcZmqHostId,
  zmqPortBlock as btcZmqPortBlock,
  zmqPortTransaction as btcZmqPortTransaction,
} from 'bitcoin-core-startos/startos/utils'
import { access } from 'node:fs/promises'
import { sdk } from './sdk'

export const apiPort = 8080

/** Eclair's reference.conf path-finding boundaries; a payment may spend the larger of the two. */
export const paymentFeeDefaults = { flatSat: 21, percent: 3 }

/**
 * Asked of StartOS in this order until one is granted as the Peer interface's
 * external port; see `bindPeerPort` in interfaces.ts. 9735 is the Lightning
 * standard. A fallback must be a port no package asks for by number: StartOS
 * assigns unrequested ports from 49152 up, so below that only a request holds
 * one.
 */
export const peerPorts = [9735, 19735, 29735]
export const defaultPeerPort = peerPorts[0]

export const apiHostId = 'api'
export const peerHostId = 'peer'
export const apiInterfaceId = 'api'
export const peerInterfaceId = 'peer'

export const dataDir = '/data'
export const chainDir = `${dataDir}/mainnet`
export const bitcoindMnt = '/mnt/bitcoin'
export const bitcoindCookie = `${bitcoindMnt}/${rpcCookieName}`

/** The Bitcoin Core wallet this package creates and eclair funds channels from. */
export const bitcoindWallet = 'eclair'

/** Host path of the API password dependents mount as `public/api`. */
export const apiPasswordFile = '/media/startos/volumes/public/api/password'

export const dbCopyMountpoint = '/mnt/db-copy'
export const dbCopyName = 'eclair.sqlite.bak'
export const dbCopySource = `/src/mainnet/${dbCopyName}`
export const restorePending = 'mainnet/before-restore-pending'

/** Whether a Restore Channel Database run is unfinished; a lookup error is not an answer. */
export const restoreIsPending = () =>
  access(sdk.volumes.main.subpath(restorePending)).then(
    () => true,
    (e: NodeJS.ErrnoException) => {
      if (e.code === 'ENOENT') return false
      throw e
    },
  )

// A copy on the server's own data drive does not survive losing that drive.
const offDataDrive = (volume: T.GrantedSharedVolume) => volume.kind !== 'local'

export const dbCopyCapable = (volume: T.GrantedSharedVolume) =>
  !volume.readonly && offDataDrive(volume)

export const getRestoreVolumes = async (effects: T.Effects) =>
  (await sdk.getSharedVolumes(effects).once()).filter(offDataDrive)

export const dbCopyState = '/tmp/db-copy-state'
export const dbCopyStatus = {
  checking: 'checking',
  up: 'up',
  down: 'down',
} as const

const observeCopy = `state=${dbCopyState}
observe() {
  printf '%s %s %s\\n' "$1" "$(date +%s)" "\${2:-}" >"$state.tmp" && mv -fT -- "$state.tmp" "$state"
}
`

export const dbCopyCheckingScript = `${observeCopy}observe ${dbCopyStatus.checking}`
export const dbCopyUnavailableScript = `${observeCopy}observe ${dbCopyStatus.down}; sleep 60; exit 1`

// The record describes the mounted source, not catalog edits awaiting restart.
export const dbCopyScript = `set -u
${observeCopy}src=${dbCopySource}
dir=${dbCopyMountpoint}/$NODE_ID
dst=$dir/${dbCopyName}
down() { observe ${dbCopyStatus.down}; exit 1; }
timeout 30 mkdir -p -- "$dir" || down
copied=
while :; do
  timeout 30 stat "$dir" >/dev/null 2>&1 || down
  if [ -n "$copied" ]; then timeout 30 test -f "$dst" || down; fi
  if [ -f "$src" ]; then
    m=$(stat -c %y "$src") || down
    if [ "$m" != "$copied" ]; then
      timeout 30 rm -f -- "$dst.tmp" &&
        timeout 600 cp -- "$src" "$dst.tmp" &&
        timeout 120 sync -- "$dst.tmp" &&
        timeout 30 mv -fT -- "$dst.tmp" "$dst" &&
        timeout 120 sync -- "$dir" || down
      copied=$m
    fi
  fi
  observe ${dbCopyStatus.up} "$copied" || down
  sleep 10
done
`

export const mainMounts = sdk.Mounts.of().mountVolume({
  volume: sdk.volumes.main,
  subpath: null,
  mountpoint: dataDir,
  readonly: false,
})

/**
 * bitcoind's RPC and ZMQ addresses for eclair.conf. Each is its own `.const()`
 * on a single string, so main re-runs only when an address eclair uses actually
 * changes, not on every bitcoind update. Absent until bitcoind's bindings
 * resolve; writing undefined then clears the keys rather than latching a stale
 * address.
 */
export const getBitcoindBundle = async (effects: T.Effects) => {
  const zmqAddr = (internalPort: number) =>
    sdk.host
      .getBridgeAddress(effects, {
        packageId: 'bitcoind',
        hostId: btcZmqHostId,
        internalPort,
      })
      .const()

  const rpc = await sdk.host
    .getBridgeAddress(effects, {
      packageId: 'bitcoind',
      hostId: btcRpcHostId,
      internalPort: btcRpcPort,
      ssl: false,
    })
    .const()
  const block = await zmqAddr(btcZmqPortBlock)
  const tx = await zmqAddr(btcZmqPortTransaction)

  return {
    'bitcoind.host': rpc?.split(':')[0],
    'bitcoind.rpcport': rpc ? Number(rpc.split(':')[1]) : undefined,
    'bitcoind.zmqblock': block ? `tcp://${block}` : undefined,
    'bitcoind.zmqtx': tx ? `tcp://${tx}` : undefined,
  }
}

const peerInterface = (
  host: Parameters<Parameters<typeof sdk.host.getOwn>[2]>[0],
) =>
  host &&
  Object.values(host.bindings)
    .flatMap((b) => Object.values(b.interfaces))
    .find((i) => i.id === peerInterfaceId)

/** A Tor address the Tor package published for the interface. */
export const isOnion = (a: T.HostnameInfo) =>
  a.metadata.kind === 'plugin' && a.metadata.packageId === 'tor'

/**
 * The Peer interface's externally reachable addresses, with StartOS domains
 * dropped — eclair accepts at most one DNS hostname and refuses to start on a
 * second.
 */
export const peerPublicAddresses = (effects: T.Effects) =>
  sdk.host
    .getOwn(effects, peerHostId, (host) => {
      const iface = peerInterface(host)
      if (!iface) return []
      return iface.addressInfo.public
        .filter({ exclude: { kind: 'domain' } })
        .format('hostname-info')
    })
    .const()

/**
 * Whether the Peer interface carries a Tor address. A boolean, so a caller
 * re-runs only when an onion appears or disappears, not on every address edit.
 */
export const peerHasOnion = (effects: T.Effects) =>
  sdk.host
    .getOwn(effects, peerHostId, (host) => {
      const iface = peerInterface(host)
      return (
        !!iface &&
        iface.addressInfo.public
          .filter({ predicate: isOnion })
          .format('hostname-info').length > 0
      )
    })
    .const()

/**
 * Eclair appends `server.port` to every entry of `server.public-ips`, so an
 * address reachable on any other port would be announced wrong; it is dropped
 * instead. `peerPort` is the port eclair both listens on and announces. Once
 * `bindPeerPort` has matched it to the external port StartOS granted, every
 * address passes; one that does not is what Node Reachability reports.
 */
export const announceable = (
  addresses: readonly T.HostnameInfo[],
  peerPort: number,
) => addresses.filter((a) => a.port === peerPort).map((a) => a.hostname)

export type BitcoindRpc = {
  url: string
  auth: string
}

/** bitcoind's JSON-RPC endpoint, authenticated with the cookie eclair also reads. */
export async function bitcoindRpc(
  effects: T.Effects,
  cookiePath: string,
): Promise<BitcoindRpc | null> {
  const addr = await sdk.host
    .getBridgeAddress(effects, {
      packageId: 'bitcoind',
      hostId: btcRpcHostId,
      internalPort: btcRpcPort,
      ssl: false,
    })
    .const()
  if (!addr) return null

  const cookie = await import('fs/promises')
    .then((fs) => fs.readFile(cookiePath, 'utf-8'))
    .catch(() => null)
  if (!cookie) return null

  return {
    url: `http://${addr}/`,
    auth: Buffer.from(cookie.trim()).toString('base64'),
  }
}

export type RpcError = { code: number; message: string }

export async function callBitcoind<A>(
  rpc: BitcoindRpc,
  method: string,
  params: unknown,
): Promise<{ result: A; error: null } | { result: null; error: RpcError }> {
  const res = await fetch(rpc.url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${rpc.auth}`,
      'content-type': 'text/plain',
    },
    body: JSON.stringify({
      jsonrpc: '1.0',
      id: 'eclair-startos',
      method,
      params,
    }),
  })
  return res.json() as Promise<
    { result: A; error: null } | { result: null; error: RpcError }
  >
}

export type GetInfo = {
  nodeId: string
  alias: string
  color: string
  blockHeight: number
  publicAddresses: string[]
}

export type BlockchainInfo = {
  blocks: number
  headers: number
  initialblockdownload: boolean
  verificationprogress: number
}

export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
