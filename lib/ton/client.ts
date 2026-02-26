// Cliente TON basado en Toncenter (HTTP JSON-RPC)
// -------------------------------------------------
// Provee una instancia de TonClient configurada según la red y el RPC
// seleccionado por el usuario. Reutiliza la instancia mientras no cambie
// la URL o API key para evitar reconexiones innecesarias.

import { TonClient } from '@ton/ton'
import { getNetwork, getRpcState, type Network } from './network'

let cache: { key: string; client: TonClient } | null = null

/**
 * Obtiene (o crea) un TonClient configurado para la red activa.
 * - Usa los endpoints de Toncenter por defecto, o los que el usuario haya puesto.
 * - Se cachea por par (url|apiKey).
 */
export function getTonClient(net?: Network): TonClient {
  const n = net ?? getNetwork()
  const rpc = getRpcState()[n]
  const key = `${rpc.url}|${rpc.apiKey}`
  if (!cache || cache.key !== key) {
    cache = {
      key,
      client: new TonClient({
        endpoint: rpc.url,
        apiKey: rpc.apiKey || undefined,
        // fetch: por defecto usa window.fetch; configurable si lo necesitas.
      }),
    }
  }
  return cache.client
}
