// Manejo de llaves y mnemónica (BIP39) para TON
// -------------------------------------------------
// Este módulo envuelve funciones de @ton/crypto para generar y validar
// mnemónicas y derivar pares de llaves ed25519. Todos los métodos están
// pensados para ejecutarse en el navegador.

import { mnemonicNew, mnemonicToPrivateKey, mnemonicValidate, type KeyPair } from '@ton/crypto'

// Utilidades de conversión a/desde hex para persistir llaves en localStorage
export function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
}

export function hexToBytes(hex: string): Uint8Array {
  if (!/^[0-9a-fA-F]*$/.test(hex) || hex.length % 2 !== 0) throw new Error('Hex inválido')
  const out = new Uint8Array(hex.length / 2)
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16)
  return out
}

/**
 * Genera una mnemónica (lista de palabras) de longitud dada.
 * Longitud recomendada: 24 para mayor entropía.
 */
export async function generateMnemonic(words = 24): Promise<string[]> {
  return await mnemonicNew(words)
}

/**
 * Valida que la mnemónica cumpla con BIP39 (checksum correcto).
 */
export async function validateMnemonic(words: string[] | string): Promise<boolean> {
  const arr = Array.isArray(words) ? words : words.trim().split(/\s+/)
  return await mnemonicValidate(arr)
}

/**
 * Deriva un par de llaves ed25519 a partir de una mnemónica BIP39.
 * Devuelve { publicKey, secretKey } como Uint8Array.
 */
export async function keyPairFromMnemonic(words: string[] | string): Promise<KeyPair> {
  const arr = Array.isArray(words) ? words : words.trim().split(/\s+/)
  return await mnemonicToPrivateKey(arr)
}

export type { KeyPair }
