import { sdk } from '../sdk'
import { acknowledgeRestore } from './acknowledgeRestore'
import { clearnetVpn } from './clearnetVpn'
import { channelDatabaseCopy } from './channelDatabaseCopy'
import { channels } from './config/channels'
import { general } from './config/general'
import { onChainFees } from './config/onChainFees'
import { paymentSettings } from './config/paymentSettings'
import { performance } from './config/performance'
import { routingFees } from './config/routingFees'
import { decodeInvoiceAction } from './decodeInvoice'
import { nodeInfo } from './nodeInfo'
import { payInvoice } from './payInvoice'
import { receivePayment } from './receivePayment'
import { restoreChannelDatabase } from './restoreChannelDatabase'
import { setApiPassword } from './setApiPassword'

export const actions = sdk.Actions.of()
  .addAction(setApiPassword)
  .addAction(nodeInfo)
  .addAction(decodeInvoiceAction)
  .addAction(payInvoice)
  .addAction(receivePayment)
  .addAction(general)
  .addAction(routingFees)
  .addAction(paymentSettings)
  .addAction(onChainFees)
  .addAction(channels)
  .addAction(performance)
  .addAction(clearnetVpn)
  .addAction(channelDatabaseCopy)
  .addAction(restoreChannelDatabase)
  .addAction(acknowledgeRestore)
