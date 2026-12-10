import { eclairConf } from '../fileModels/eclair.conf'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { GetInfo, apiPort, dbCopyCapable } from '../utils'

const { InputSpec, Value } = sdk

export const channelDatabaseCopy = sdk.Action.withInput(
  // id
  'channel-database-copy',

  // metadata
  async ({ effects }) => ({
    name: i18n('Channel Database Copy'),
    description: i18n(
      "Keep a continuous copy of Eclair's channel database on a shared volume on another drive or a network share. If this server's data drive fails, restore Eclair from a StartOS backup, then run Restore Channel Database to bring its channels up to date from this copy.",
    ),
    warning: null,
    allowedStatuses: 'only-running',
    group: null,
    visibility: 'enabled',
  }),

  // input spec
  InputSpec.of({
    volume: Value.dynamicSelect(async ({ effects }) => ({
      name: i18n('Shared volume'),
      description: i18n(
        "A shared volume appears here once you grant Eclair read and write access to it. Volumes on the server's data drive, including volumes restored from a backup, are not offered.",
      ),
      values: Object.fromEntries([
        ['off', i18n('Off')],
        ...(await sdk.getSharedVolumes(effects).once())
          .filter(dbCopyCapable)
          .map((v) => [v.id, v.name]),
      ]),
      default: 'off',
    })),
  }),

  // pre-fill
  async ({ effects }) => ({
    volume: (await storeJson.read((s) => s.dbCopy?.volumeId).once()) ?? 'off',
  }),

  // execution
  async ({ effects, input }) => {
    if (input.volume === 'off') {
      await storeJson.merge(effects, { dbCopy: null })
      return null
    }

    const volume = (await sdk.getSharedVolumes(effects).once()).find(
      (v) => v.id === input.volume,
    )
    if (!volume || !dbCopyCapable(volume)) {
      throw new Error(
        i18n(
          "Grant Eclair read and write access to a shared volume that is not on the server's data drive, then choose it here.",
        ),
      )
    }

    const password = await eclairConf.read((c) => c['api.password']).once()
    const res = await fetch(`http://127.0.0.1:${apiPort}/getinfo`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`:${password}`).toString('base64')}`,
      },
    })
    if (!res.ok) throw new Error(i18n('Error fetching node info'))
    const { nodeId } = (await res.json()) as GetInfo

    await storeJson.merge(effects, { dbCopy: { volumeId: volume.id, nodeId } })
    return null
  },
)
