# Eclair

Install Bitcoin first and let it finish syncing before you start Eclair. Eclair refuses to run against a node that is still catching up, and it needs that node kept unpruned with the transaction index on — a setting you cannot change later without resyncing the whole chain.

## Documentation

- [Eclair documentation](https://github.com/ACINQ/eclair/tree/master/docs) — the upstream guides: configuration, usage, Tor, monitoring and the release notes.
- [Eclair API reference](https://acinq.github.io/eclair) — every API call, with examples.

## What you get on StartOS

A full Lightning routing node. Eclair opens payment channels, forwards other people's payments and earns fees on them, and lets you send and receive Lightning payments yourself.

Eclair has no screen of its own. Everything you do with it goes through its **API** interface, either from a client that speaks it or from the `eclair-cli` command line tool. The **Peer** interface is how other Lightning nodes reach you to open channels.

Your on-chain money lives in your Bitcoin service, not here. Eclair opens channels by spending from a wallet called `eclair` that it creates inside Bitcoin, and channels you close pay back into that same wallet. Back up Bitcoin as well as Eclair, or you will restore your channels without the coins behind them. Any other service you give access to your Bitcoin node can also spend from that wallet, so install alongside Bitcoin only services you trust with those coins.

## Getting set up

1. Install Bitcoin and wait for it to finish syncing. This takes days on a fresh node. If StartOS reports that the Bitcoin version is incompatible with Eclair, update Bitcoin.
2. Bitcoin will show a task asking you to change three settings — ZeroMQ, the transaction index and pruning. Approve it. Eclair cannot run otherwise.
3. Open Eclair and run the **Set API Password** task. The password appears once, so copy it somewhere safe before closing the dialog. Eclair will not start until you have done this.
4. Start Eclair. It will sit at "starting" for a minute or two while it loads, and longer if Bitcoin is still catching up.
5. Install and start Tor for outbound peer connections. To let peers connect to you, add an address to the **Peer** interface — a Tor address is the simplest. Without a published address, you can still connect to peers, but they cannot initiate a connection to you. Eclair will say so under **Node Reachability**.
6. Run **Node Info** to get your node's URI — the address another node needs in order to open a channel with you.

   The URI ends in a port number, and on most servers that is 9735, the Lightning standard. If you already run another Lightning service it will have taken 9735 first, and Eclair uses 19735 instead (or 29735 if that is taken too) — your URI will show that port. Nothing needs doing; give people the URI exactly as shown. If you forward a port on your router for Eclair, forward that one.

   One exception: if the Peer interface already has a Tor address, Eclair keeps its current port so that address keeps working, and stays reachable over Tor only. **Node Reachability** will say so if you also add a public address. To reach peers over clearnet as well, remove the Tor address, wait for Eclair to move to a free port, then add a Tor address back — it will be a new address. The same holds after restoring a backup that had a Tor address: Eclair keeps its port for it, and **Node Reachability** says what to do if the address does not come back.

7. Send some bitcoin to your Bitcoin service. You cannot open a channel until there are coins in the `eclair` wallet to fund it with.

## Using Eclair

### The API

Connect to the **API** interface with an **empty username** and your API password. Use a command-line client or an application that connects through its own backend: direct browser API and WebSocket connections are blocked for security. You can also use the StartOS actions below without an external client.

From a terminal, `eclair-cli` is bundled in the service:

```
start-cli package attach eclair -n eclair-sub -- eclair-cli getinfo
```

It asks for your API password. Don't pass it with `-p`, which leaves it in your shell history.

The same interface carries a WebSocket at `/ws` that pushes an event whenever you receive a payment.

### Outbound traffic

Publishing the **Peer** interface through StartTunnel controls incoming connections, not Eclair's outbound route. By default, Eclair sends outgoing peer connections through Tor's SOCKS proxy. If Tor is down, those connections fail rather than falling back to direct connections. If you configure Eclair to connect directly instead and use StartTunnel to keep your home IP private, send Eclair's outbound traffic through that tunnel too; otherwise those peers see your home IP. If you use the tunnel only for another reason, such as a port your router can't forward, there is nothing to change.

### Actions

- **Set API Password** — generates your API password, and generates a new one whenever you want to cut off everything currently connected. Eclair restarts with the new password, and every client needs it to reconnect.
- **Node Info** — your node's public key, alias, block height and the URIs peers can reach you at.
- **Decode Invoice** — shows what an invoice asks for without paying it: its amount, destination, description, when it was created and expires, its network and its payment hash. Run it on any invoice you want to check before paying.
- **Pay Invoice** — pays a Lightning invoice from your node without a wallet app: paste it and enter an amount only if the invoice leaves it open. By default, routing fees are capped at 21 sats or 3% of the amount, whichever is more; change that in **Payment Settings**. Every form shows the configured fee policy. Payments cannot be reversed, and Eclair pays the destination and amount the invoice carries, so check an invoice first with **Decode Invoice**: the form will not submit until you tick that you decoded the invoice and confirmed its amount and destination. The result shows what was paid and the preimage; the fee appears once all payment parts settle. If it says **Payment pending**, the outcome is uncertain: don't pay a replacement invoice, and run Pay Invoice again with the same invoice later. It checks recorded outcomes before sending another attempt; an already-sent or pending payment is not sent again. A service that needs a payment from you can raise the same prompt with the invoice locked and its amount and destination shown; you still tick the confirmation yourself.
- **Receive Payment** creates an invoice for someone to pay you: set an amount (or leave it empty to let them choose), a description they will see, and how long it stays payable, then show them the QR code or send them the invoice text. All three live under **Payments**.
- **General Settings** — your node's name and color, whether new channels are announced to the network, and trampoline relaying. An unannounced node can still send and receive; it just won't be routed through by strangers.
- **Payment Settings** — the most your node may pay in routing fees when it sends a payment.
- **Routing Fees** — what you charge to forward other people's payments.
- **On-Chain Fees** — how quickly you want channel openings and closings to confirm. **Maximum Funding Feerate** protects channel opens and splices from inaccurate fee estimates; raise it or use RBF when one stalls. If a channel close is stuck unconfirmed, raise **Maximum Closing Feerate**; Eclair restarts and re-bids the transaction at the higher rate.
- **Channel Settings** — the smallest and largest channels you will accept, and what to do about coins left locked by a channel opening that was interrupted. If Eclair refuses to start and complains about locked coins, set that to **Unlock**.
- **Channel Database Copy** — keeps a continuous copy of your channel database on another drive or a network share. Give Eclair read and write access to a shared volume in StartOS first, then choose it here. If the drive goes away, Eclair keeps running and the **Channel Database Copy** health check tells you the copy has stopped.
- **Restore Channel Database** — with Eclair stopped, replaces its channel database with that copy. See Backups below.
- **Performance** — how much memory Eclair may use. Raise it if Eclair stops with an out-of-memory error; a node with many channels needs more than the default.

Eclair reads its settings only when it starts, so saving any of them restarts Eclair if it is running.

### Backups

A backup of Eclair captures your node identity, your channels and your payment history. It does not capture your on-chain coins — those are in Bitcoin's wallet, so back up Bitcoin too. After restoring, Eclair rebuilds its map of the network from your peers, and payments will fail to route until it has.

After setting up **Channel Database Copy**, take a StartOS backup of Eclair to save the node's identity and copy configuration. The shared volume itself is not part of the backup. A green copy check does not prove the copy includes the latest channel change.

If you change the source of a network share, restart Eclair before relying on the edited share. Until then, the copy check can still be reporting on the old share.

If the data drive fails and you know the shared copy holds the latest channel state, restore Eclair from a backup made while the copy was set up. Grant Eclair access to the shared volume on the attached drive or network share that holds the copy. Read-only access is enough. Then run **Restore Channel Database** while Eclair is stopped. If the swap is interrupted, run the action again and choose **Resume interrupted restore**. You do not need the shared volume to resume.

**Never start Eclair from an out-of-date backup.** Every payment changes your channels, so a backup is out of date as soon as the node runs after it was taken. Starting from old channel state can lose the funds in those channels. For backups made with 0.14.6:4 or later, the **Start Restored Node** task keeps Eclair stopped after restoring: run it only if no other copy of this node is running and nothing ran it after the backup was taken. Older backups restore their original package without this safeguard, even if you updated Eclair afterward. Never restore an old backup expecting the updated package to stop it.

## Limitations

Eclair runs on mainnet only, and the checks it normally makes against outside block explorers are turned off so that nothing about your node leaves your server.
