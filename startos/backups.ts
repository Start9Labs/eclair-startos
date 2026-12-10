import { acknowledgeRestore } from './actions/acknowledgeRestore'
import { i18n } from './i18n'
import { sdk } from './sdk'

export const { createBackup, restoreInit } = sdk.setupBackups(
  async ({ effects }) =>
    sdk.Backups.ofVolumes('main')
      .setOptions({
        exclude: [
          // StartOS stops the service first, so eclair.sqlite needs neither its snapshot nor sidecars.
          'mainnet/network.sqlite',
          'mainnet/network.sqlite-shm',
          'mainnet/network.sqlite-wal',
          'eclair*.log',
          'notifications*.log',
          '*.unparseable-*',
          'mainnet/eclair.sqlite.bak',
          // Finished restores only; an unfinished one keeps the previous database.
          'mainnet/before-restore-2*/',
        ],
      })
      .setPostRestore(async (effects) => {
        await sdk.action.createOwnTask(
          effects,
          acknowledgeRestore,
          'critical',
          {
            reason: i18n(
              'This channel database came from a backup. If this node ran anywhere after the backup was taken, its channel state is out of date and starting Eclair can lose the funds in those channels.',
            ),
          },
        )
      }),
)
