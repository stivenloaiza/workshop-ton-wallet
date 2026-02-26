// Consulta de balance para una dirección TON
// -----------------------------------------
// Provee helpers para convertir TON <-> nanoTON y para obtener el balance
// actual de una dirección utilizando el TonClient configurado.

import { Address, fromNano, toNano } from '@ton/core'
import { getTonClient } from './client'

export function tonToNano(amountTon: number | string) {
  return toNano(typeof amountTon === 'number' ? amountTon.toString() : amountTon)
}

export function nanoToTon(nano: bigint | string) {
  const n = typeof nano === 'bigint' ? nano : BigInt(nano)
  return Number(fromNano(n))
}

/**
 * Obtiene el balance (en TON, número decimal) de una dirección (string).
 */
export async function getAddressBalanceTon(address: string): Promise<number> {
  const client = getTonClient()
  const bal = await client.getBalance(Address.parse(address))
  return Number(fromNano(bal))
}
