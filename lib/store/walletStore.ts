// Store mínimo para cuentas de wallet con persistencia localStorage
// ----------------------------------------------------------------
// Este store observable mantiene la lista de cuentas creadas y cuál es la actual.
// Se usa en el Home para mostrar la dirección activa y firmar transacciones.
// ATENCIÓN: Demo educativa. Las claves se guardan en texto claro (hex) sin cifrado.

import { hexToBytes } from '../ton/keys'
import type { Account } from '../ton/wallet'

export type WalletState = {
  version: 1
  accounts: Account[]
  currentAccountId?: string
}

const LS_KEY = 'cafetech_wallet_state_v1'

function load(): WalletState {
  if (typeof window === 'undefined') return { version: 1, accounts: [] }
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return { version: 1, accounts: [] }
    const parsed = JSON.parse(raw) as WalletState
    if (!parsed.version) return { version: 1, accounts: [] }
    return parsed
  } catch {
    return { version: 1, accounts: [] }
  }
}

function save(s: WalletState) {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(LS_KEY, JSON.stringify(s)) } catch {}
}

let state: WalletState = load()
const listeners = new Set<() => void>()

function setState(patch: Partial<WalletState>) {
  state = { ...state, ...patch }
  save(state)
  listeners.forEach((l) => l())
}

function getState(): WalletState {
  return state
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

function addAccount(acc: Account, makeCurrent = true) {
  const exists = state.accounts.some((a) => a.address === acc.address)
  const accounts = exists ? state.accounts : [...state.accounts, acc]
  const currentAccountId = makeCurrent ? acc.id : state.currentAccountId
  setState({ accounts, currentAccountId })
  return acc
}

function setCurrentAccount(id: string) {
  if (!state.accounts.some((a) => a.id === id)) return
  setState({ currentAccountId: id })
}

function getCurrentAccount(): Account | undefined {
  return state.accounts.find((a) => a.id === state.currentAccountId)
}

function getKeyPairBytes(acc: Account) {
  return {
    publicKey: hexToBytes(acc.publicKeyHex),
    secretKey: hexToBytes(acc.secretKeyHex),
  }
}

export const walletStore = {
  getState,
  subscribe,
  addAccount,
  setCurrentAccount,
  getCurrentAccount,
  getKeyPairBytes,
}
