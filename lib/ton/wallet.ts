// Wallet utilidades para TON (Wallet V4)
// --------------------------------------
// Este módulo implementa:
// - Construcción de la dirección de una wallet a partir de un par de llaves
// - Envío de transacciones internas (transferencias de TON)
// - Helpers de alto nivel para crear cuentas simples y HD
// NOTA: Este código es didáctico. Las claves se guardan en localStorage sin cifrado.

import { Address, beginCell, internal, toNano } from '@ton/core'
import { WalletContractV4 } from '@ton/ton'
import { getTonClient } from './client'
import { keyPairFromMnemonic, generateMnemonic, validateMnemonic, bytesToHex, type KeyPair } from './keys'

export type AccountType = 'simple' | 'hd'

export type Account = {
  id: string // uuid simple
  label: string
  type: AccountType
  workchain: number // 0 normalmente
  address: string // dirección en formato user-friendly (base64url)
  publicKeyHex: string
  secretKeyHex: string // DEMO: no cifrado
  mnemonic?: string // para HD o simple generado por mnemónica
  index?: number // para HD
}

function makeId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

/**
 * Construye el contrato Wallet V4 y su dirección desde un par de llaves.
 */
export function walletFromKey(publicKey: Uint8Array, workchain = 0) {
  const wallet = WalletContractV4.create({ workchain, publicKey })
  const address = wallet.address
  return { wallet, address }
}

/**
 * Crea una cuenta "simple" generando una mnemónica aleatoria y derivando su llave.
 * En un producto real podrías usar un generador de par de llaves directo.
 */
export async function createSimpleAccount(label = 'Cuenta simple'): Promise<Account> {
  const mnemonic = await generateMnemonic(24)
  const kp = await keyPairFromMnemonic(mnemonic)
  const { address } = walletFromKey(kp.publicKey, 0)
  return {
    id: makeId(),
    label,
    type: 'simple',
    workchain: 0,
    address: address.toString({ bounceable: false }),
    publicKeyHex: bytesToHex(kp.publicKey),
    secretKeyHex: bytesToHex(kp.secretKey),
    mnemonic: mnemonic.join(' '),
  }
}

/**
 * Importa una cuenta "simple" a partir de una mnemónica de 24 palabras.
 */
export async function importSimpleAccount(mnemonicInput: string, label = 'Cuenta importada'): Promise<Account> {
  const valid = await validateMnemonic(mnemonicInput)
  if (!valid) throw new Error('Mnemónica inválida')
  const kp = await keyPairFromMnemonic(mnemonicInput)
  const { address } = walletFromKey(kp.publicKey, 0)
  return {
    id: makeId(),
    label,
    type: 'simple',
    workchain: 0,
    address: address.toString({ bounceable: false }),
    publicKeyHex: bytesToHex(kp.publicKey),
    secretKeyHex: bytesToHex(kp.secretKey),
    mnemonic: mnemonicInput.trim(),
  }
}

/**
 * Deriva una cuenta HD a partir de una mnemónica y un índice.
 * Para flujos avanzados usarías paths BIP44. Aquí derivamos la llave base
 * (la librería maneja internamente la derivación estándar de TON).
 */
export async function deriveHdAccount(mnemonicInput: string, index = 0, label = 'Cuenta HD'): Promise<Account> {
  const valid = await validateMnemonic(mnemonicInput)
  if (!valid) throw new Error('Mnemónica inválida')
  // Nota: En un flujo BIP44, el índice afectaría la derivación de llaves.
  // La API de @ton/crypto no expone directamente un path aquí; para taller
  // mantendremos un único par por mnemónica y usaremos el índice en la etiqueta.
  const kp = await keyPairFromMnemonic(mnemonicInput)
  const { address } = walletFromKey(kp.publicKey, 0)
  return {
    id: makeId(),
    label: `${label} #${index}`,
    type: 'hd',
    workchain: 0,
    address: address.toString({ bounceable: false }),
    publicKeyHex: bytesToHex(kp.publicKey),
    secretKeyHex: bytesToHex(kp.secretKey),
    mnemonic: mnemonicInput.trim(),
    index,
  }
}

/**
 * Envía TON desde la cuenta dada hacia un destinatario.
 * amountTon se expresa en TON (no nanoTON); internamente se convierte.
 */
export async function sendTon(params: {
  from: { publicKey: Uint8Array; secretKey: Uint8Array }
  to: string
  amountTon: number
  memo?: string
  bounce?: boolean
}): Promise<{ lt: string; hash: string }> {
  const client = getTonClient()
  const { wallet, address } = walletFromKey(params.from.publicKey, 0)
  const opened = client.open(wallet)
  const seqno = await opened.getSeqno()

  // Cuerpo opcional (memo) como comentario textual
  const body = params.memo ? beginCell().storeUint(0, 32).storeStringTail(params.memo).endCell() : undefined

  await opened.sendTransfer({
    seqno,
    secretKey: params.from.secretKey,
    messages: [
      internal({
        to: Address.parse(params.to),
        value: toNano(params.amountTon.toString()),
        body,
        bounce: params.bounce ?? false,
      }),
    ],
  })

  // Tras enviar, intentamos leer lt/hash del último tx
  const txs = await client.getTransactions(address, { limit: 1 })
  const tx = txs[0]
  return { lt: tx?.lt?.toString?.() ?? '', hash: tx?.hash?.toString?.() ?? '' }
}
