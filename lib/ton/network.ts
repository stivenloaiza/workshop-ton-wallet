// Utilidades de red y configuración RPC para TON
// -------------------------------------------------
// Este módulo centraliza tipos y configuración de red (testnet/mainnet),
// endpoints RPC (Toncenter por defecto) y persistencia en localStorage.
// Está pensado para ejecutarse en el navegador (no usa APIs de Node).

export type Network = 'mainnet' | 'testnet'

export type RpcConfig = { url: string; apiKey: string }
export type RpcState = { mainnet: RpcConfig; testnet: RpcConfig }

const DEFAULTS: RpcState = {
  mainnet: { url: 'https://toncenter.com/api/v2/jsonRPC', apiKey: '' },
  testnet: { url: 'https://testnet.toncenter.com/api/v2/jsonRPC', apiKey: '' },
}

const LS_KEYS = {
  network: 'cafetech_active_network',
  rpc: 'cafetech_rpc',
}

let currentNetwork: Network = 'testnet'
let currentRpc: RpcState = { ...DEFAULTS }

// Carga perezosa desde localStorage (si existe en el navegador)
if (typeof window !== 'undefined') {
  try {
    const savedNet = localStorage.getItem(LS_KEYS.network) as Network | null
    if (savedNet === 'mainnet' || savedNet === 'testnet') currentNetwork = savedNet
  } catch {}
  try {
    const savedRpc = localStorage.getItem(LS_KEYS.rpc)
    if (savedRpc) {
      const parsed = JSON.parse(savedRpc) as RpcState
      if (parsed?.mainnet?.url && parsed?.testnet?.url) currentRpc = parsed
    }
  } catch {}
}

export function getNetwork(): Network {
  return currentNetwork
}

export function setNetwork(n: Network) {
  currentNetwork = n
  if (typeof window !== 'undefined') {
    try { localStorage.setItem(LS_KEYS.network, n) } catch {}
  }
}

export function getRpcState(): RpcState {
  return currentRpc
}

export function setRpcState(next: RpcState) {
  currentRpc = next
  if (typeof window !== 'undefined') {
    try { localStorage.setItem(LS_KEYS.rpc, JSON.stringify(next)) } catch {}
  }
}

export function updateRpc(network: Network, patch: Partial<RpcConfig>) {
  const updated = { ...currentRpc[network], ...patch }
  const next: RpcState = { ...currentRpc, [network]: updated }
  setRpcState(next)
}

export const DEFAULT_RPC = DEFAULTS
