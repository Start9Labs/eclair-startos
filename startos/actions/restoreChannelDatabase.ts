import { SubContainer } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'
import { manifest } from '../manifest'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import {
  dbCopyMountpoint,
  dbCopyName,
  mainMounts,
  offDataDrive,
  restoreIsPending,
  restorePending,
} from '../utils'
import { acknowledgeRestore } from './acknowledgeRestore'

const { InputSpec, Value } = sdk

const db = '/data/mainnet/eclair.sqlite'
const resume = 'resume'

const stageScript = `set -eu
test -s "${dbCopyMountpoint}/$NODE_ID/${dbCopyName}"
mkdir -p /data/mainnet
cp "${dbCopyMountpoint}/$NODE_ID/${dbCopyName}" "${db}.restore-tmp"
sync "${db}.restore-tmp"
`

// Resumable: the pending folder exists until the staged copy is durably installed.
const swapScript = `set -eu
pending=/data/${restorePending}
mkdir -p "$pending"
if [ -e "${db}.restore-tmp" ]; then
  for f in "${db}" "${db}-wal" "${db}-shm" "${db}.bak"; do
    if [ -e "$f" ]; then mv -n "$f" "$pending/"; fi
  done
  mv "${db}.restore-tmp" "${db}"
fi
test -s "${db}"
sync /data/mainnet
mv "$pending" "/data/mainnet/before-restore-$(date -u +%Y%m%dT%H%M%SZ)"
sync /data/mainnet
`

export const restoreChannelDatabase = sdk.Action.withInput(
  // id
  'restore-channel-database',

  // metadata
  async ({ effects }) => ({
    name: i18n('Restore Channel Database'),
    description: i18n(
      "Replace Eclair's channel database with the copy kept by Channel Database Copy, for example after restoring Eclair from a StartOS backup onto a new data drive. The database it replaces is kept in a before-restore folder beside it.",
    ),
    warning: i18n(
      'Restore only if the copy is the latest state of your channels and no other copy of this node is running. Eclair broadcasting an out-of-date channel state lets the peer claim the whole channel balance.',
    ),
    allowedStatuses: 'only-stopped',
    group: null,
    visibility: 'enabled',
  }),

  // input spec
  InputSpec.of({
    volume: Value.dynamicSelect<Record<string, string>>(async ({ effects }) => {
      if (await restoreIsPending()) {
        return {
          name: i18n('Restore Channel Database'),
          values: { [resume]: i18n('Resume interrupted restore') },
          default: resume,
        }
      }
      const volumes = (await sdk.getSharedVolumes(effects).once()).filter(
        offDataDrive,
      )
      return {
        name: i18n('Shared volume'),
        description: i18n(
          "The shared volume holding the copy. It appears here once you grant Eclair access to it. Volumes on the server's data drive, including volumes restored from a backup, are not offered.",
        ),
        values: Object.fromEntries(volumes.map((v) => [v.id, v.name])),
        default: volumes[0]?.id ?? '',
      }
    }),
  }),

  // pre-fill
  async ({ effects }) => {
    if (await restoreIsPending()) return { volume: resume }
    const volumeId = await storeJson.read((s) => s.dbCopy?.volumeId).once()
    const granted = (await sdk.getSharedVolumes(effects).once()).some(
      (v) => v.id === volumeId && offDataDrive(v),
    )
    return granted ? { volume: volumeId! } : null
  },

  // execution
  async ({ effects, input }) => {
    const run = async (
      sub: SubContainer<typeof manifest>,
      script: string,
      env: Record<string, string> = {},
    ) => {
      const res = await sub.exec(['sh', '-c', script], {
        env,
        timeout: 30 * 60_000,
      })
      if (res.exitCode !== 0) {
        throw new Error(
          i18n('Could not restore ${path} from that volume: ${error}', {
            path: dbCopyName,
            error: String(res.stderr).trim() || String(res.exitCode),
          }),
        )
      }
    }

    if (await restoreIsPending()) {
      if (input.volume !== resume) {
        throw new Error(
          i18n(
            'A Restore Channel Database run did not finish. Run it again before starting Eclair.',
          ),
        )
      }
      await sdk.SubContainer.withTemp(
        effects,
        { imageId: 'eclair' },
        mainMounts,
        'restore-channel-database',
        (sub) => run(sub, swapScript),
      )
      return null
    }
    if (input.volume === resume) {
      throw new Error(i18n('There is no interrupted restore to resume.'))
    }
    const volume = (await sdk.getSharedVolumes(effects).once()).find(
      (v) => v.id === input.volume,
    )
    if (!volume || !offDataDrive(volume)) {
      throw new Error(
        i18n(
          "That volume is not granted to Eclair, or is on the server's data drive. Grant Eclair access to the volume holding the copy, then choose it here.",
        ),
      )
    }

    const nodeId = await storeJson.read((s) => s.dbCopy?.nodeId).once()
    if (!nodeId) {
      throw new Error(
        i18n(
          'This node has no record of a Channel Database Copy. Restore Eclair from the StartOS backup taken while the copy was set up, then try again.',
        ),
      )
    }

    await sdk.SubContainer.withTemp(
      effects,
      { imageId: 'eclair' },
      mainMounts.mountSharedVolume({
        id: volume.id,
        mountpoint: dbCopyMountpoint,
        readonly: true,
      }),
      'restore-channel-database',
      async (sub) => {
        await run(sub, stageScript, { NODE_ID: nodeId })
        await sdk.action.createOwnTask(
          effects,
          acknowledgeRestore,
          'critical',
          {
            reason: i18n(
              'This channel database came from a copy. If this node ran anywhere after the copy was made, its channel state is out of date and starting Eclair can lose the funds in those channels.',
            ),
          },
        )
        await run(sub, swapScript)
      },
    )
    return null
  },
)
