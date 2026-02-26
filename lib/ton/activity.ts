// Actividad/transacciones recientes para una dirección TON
// --------------------------------------------------------
// Implementa una lectura simple de transacciones usando TonClient.getTransactions
// y las mapea a un formato amigable para la UI.

import { Address, fromNano } from '@ton/core'
import { getTonClient } from './client'

export type UiActivityItem = {
  id: string
  type: 'send' | 'receive'
  amount: number // TON
  address: string // contraparte
  status: 'pending' | 'confirmed' | 'failed'
  date: string // ISO o legible
}

/**
 * Lee las últimas N transacciones para una cuenta y las mapea al formato UI.
 */
export async function listRecentActivity(address: string, limit = 10): Promise<UiActivityItem[]> {
  const client = getTonClient()
  const addr = Address.parse(address)
  const txs = await client.getTransactions(addr, { limit })

  return txs.map((tx, i) => {
    // Heurística simple: si la primera entrada es de salida hacia otro address.
    // Toncenter devuelve in/out messages; aquí consolidamos el valor total.
    const out = tx.outMsgs?.[0]
    const incoming = !out
    const amountNano = incoming ? tx.inMsg?.value ?? 0n : out?.value ?? 0n
    const peer = incoming ? tx.inMsg?.source : out?.destination

    // Estado: pending/confirmed/failed — Toncenter devuelve bool success
    const ok = tx.success ?? true
    const status: 'pending' | 'confirmed' | 'failed' = ok ? 'confirmed' : 'failed'

    const d = new Date((tx.now || Math.floor(Date.now() / 1000)) * 1000)

    return {
      id: `${tx.lt.toString()}_${i}`,
      type: incoming ? 'receive' : 'send',
      amount: Number(fromNano(amountNano)),
      address: peer ? peer.toString({ bounceable: false }) : '',
      status,
      date: d.toISOString().replace('T', ' ').slice(0, 16),
    }
  })
}
