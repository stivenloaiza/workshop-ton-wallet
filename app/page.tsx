'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

// Nota para el workshop:
// Esta pantalla es SOLO la vista (UI) de una wallet inspirada en MetaMask para la
// blockchain de TON. No hay lógica real de blockchain aquí: todos los datos son
// simulados. Los comentarios en español explican dónde y cómo conectarás la
// lógica real después (SDK/cliente TON, manejo de llaves, etc.).

// Tipos básicos para el estado de la UI
type Network = 'mainnet' | 'testnet'

type ActivityItem = {
  id: string
  type: 'send' | 'receive'
  amount: number // TON
  address: string // dirección contraparte
  status: 'pending' | 'confirmed' | 'failed'
  date: string
}

type RpcConfig = { url: string; apiKey: string }
type RpcState = { mainnet: RpcConfig; testnet: RpcConfig }

export default function Home() {
  // Estado de la red seleccionada (UI solamente). En una integración real se
  // debería persistir en localStorage y propagar vía Context a toda la app.
  const [network, setNetwork] = useState<Network>('testnet')

  // Panel activo opcional (para resaltar secciones al hacer clic en acciones)
  const [activePanel, setActivePanel] = useState<'none' | 'create' | 'send'>('none')

  // Refs a secciones para hacer scroll suave al activar acciones
  const createSimpleRef = useRef<HTMLDivElement | null>(null)
  const createHDRef = useRef<HTMLDivElement | null>(null)
  const sendRef = useRef<HTMLDivElement | null>(null)

  // Estado de configuración RPC por red (solo UI/educativo)
  const [rpc, setRpc] = useState<RpcState>({
    mainnet: { url: '', apiKey: '' },
    testnet: { url: '', apiKey: '' },
  })

  // Carga/persistencia opcional de RPC en localStorage (UI didáctica)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('cafetech_rpc')
      if (saved) {
        const parsed = JSON.parse(saved) as RpcState
        setRpc(parsed)
      }
    } catch {}
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem('cafetech_rpc', JSON.stringify(rpc))
    } catch {}
  }, [rpc])

  // Helper para resaltar panel y hacer scroll
  const scrollInto = (ref: React.RefObject<HTMLDivElement>, panel: 'none' | 'create' | 'send' = 'none') => {
    setActivePanel(panel)
    ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Datos simulados de cuenta y balance. En una integración real:
  // - La dirección provendría de la wallet actual (simple o HD derivada)
  // - El balance se consultaría contra un endpoint de TON según la red elegida
  const [currentAddress] = useState('UQCb...9K2x')
  const [balance, setBalance] = useState<number>(12.345678)

  // Actividad ficticia; en producción vendría de un indexer o del historial local
  const [activity] = useState<ActivityItem[]>([
    { id: '1', type: 'send', amount: 1.2, address: 'UQf8...abcd', status: 'confirmed', date: '2025-10-01 10:20' },
    { id: '2', type: 'receive', amount: 0.5, address: 'UQd1...ef01', status: 'pending', date: '2025-10-01 09:15' },
    { id: '3', type: 'send', amount: 0.05, address: 'UQaa...8888', status: 'failed', date: '2025-09-30 21:03' },
  ])

  // Formatear balance con 5 decimales para visualización
  const prettyBalance = useMemo(() => balance.toFixed(5), [balance])

  // Maneja 'Refrescar' del balance (solo simula un ligero cambio)
  const refreshBalance = () => {
    // En una implementación real, aquí llamarías al SDK/cliente de TON.
    setBalance((b) => Number((b + (Math.random() - 0.5) * 0.02).toFixed(6)))
  }

  // Accesibilidad: permitir colapsar el panel activo con Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActivePanel('none')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-50 to-white text-zinc-900 dark:from-black dark:to-zinc-950 dark:text-zinc-50">
      {/* Contenedor principal centrado con ancho máximo cómodo */}
      <div className="mx-auto max-w-6xl p-4 sm:p-6 lg:p-8">
        {/* Navbar superior */}
        <Navbar
          network={network}
          onChangeNetwork={setNetwork}
        />

        {/* Layout responsive: en desktop dividimos en dos columnas */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-5">
          {/* Columna izquierda: cuenta, balance y acciones */}
          <section className="md:col-span-3 space-y-6">
            <AccountCard address={currentAddress} />
            <BalanceCard network={network} balance={prettyBalance} onRefresh={refreshBalance} />
            <ActionsGrid onCreate={() => scrollInto(createSimpleRef, 'create')} onCreateHD={() => scrollInto(createHDRef, 'create')} onSend={() => scrollInto(sendRef, 'send')} />

            {/* Crear wallet simple (inline) */}
            <div ref={createSimpleRef}>
              <CreateWalletSimpleCard highlight={activePanel === 'create'} />
            </div>

            {/* Crear wallet HD con generación de semilla (inline) */}
            <div ref={createHDRef}>
              <CreateWalletHDCard highlight={activePanel === 'create'} />
            </div>

            {/* Enviar transacción (inline) */}
            <div ref={sendRef}>
              <SendTxCard network={network} highlight={activePanel === 'send'} />
            </div>
          </section>

          {/* Columna derecha: red/RPC y actividad */}
          <aside className="md:col-span-2 space-y-6">
            <NetworkRpcPanel network={network} rpc={rpc} onChange={setRpc} />
            <ActivityList items={activity} />
          </aside>
        </div>

        {/* Pie de página simple */}
        <Footer />
      </div>

    </div>
  )
}

// ---------------------------
// Componentes de Presentación
// ---------------------------

function Navbar({
  network,
  onChangeNetwork,
}: {
  network: Network
  onChangeNetwork: (n: Network) => void
}) {
  return (
    <nav className="flex items-center justify-between rounded-2xl border border-zinc-200/60 bg-white/60 p-3 backdrop-blur-md dark:border-zinc-800/60 dark:bg-zinc-900/50">
      {/* Branding del workshop */}
      <div className="flex items-center gap-3">
        <div className="size-9 rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 shadow-sm" />
        <div>
          <div className="text-sm font-semibold tracking-tight">CafeTech Wallet</div>
          <div className="text-xs text-zinc-500 dark:text-zinc-400">Workshop • TON</div>
        </div>
        <span className="ml-2 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">Beta</span>
      </div>

      {/* Controles de red */}
      <div className="flex items-center gap-2">
        <NetworkSelector value={network} onChange={onChangeNetwork} />
      </div>
    </nav>
  )
}

function NetworkSelector({ value, onChange }: { value: Network; onChange: (n: Network) => void }) {
  // Componente select simple para alternar testnet/mainnet.
  // En una app real, podría mostrar advertencias y cambiar endpoints.
  return (
    <label className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <span className="text-zinc-500">Red</span>
      <select
        className="bg-transparent outline-none"
        value={value}
        onChange={(e) => onChange(e.target.value as Network)}
        aria-label="Selector de red"
      >
        <option value="testnet">Testnet</option>
        <option value="mainnet">Mainnet</option>
      </select>
    </label>
  )
}

function AccountCard({ address }: { address: string }) {
  // Muestra la dirección de la cuenta actual y un botón para copiar.
  // La UI incluye un avatar geométrico como identificador visual.
  const truncated = `${address.slice(0, 4)}…${address.slice(-4)}`
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address)
    } catch {
      // En un entorno no seguro o sin permisos, podrías mostrar un toast.
    }
  }
  return (
    <div className="rounded-2xl border border-zinc-200/60 bg-white/70 p-5 shadow-sm backdrop-blur-md dark:border-zinc-800/60 dark:bg-zinc-900/50">
      <div className="flex items-center gap-4">
        <div className="size-12 shrink-0 rounded-xl bg-[conic-gradient(var(--tw-gradient-stops))] from-indigo-500 via-sky-400 to-indigo-500" />
        <div className="flex min-w-0 flex-1 items-center justify-between">
          <div className="min-w-0">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">Cuenta actual</div>
            <div className="truncate text-lg font-semibold tracking-tight">{truncated}</div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={copy}
              className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm shadow-sm transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
            >
              Copiar
            </button>
            <button
              className="rounded-xl border border-zinc-200 px-3 py-2 text-sm text-zinc-600 transition hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
              aria-label="Cambiar cuenta"
            >
              Cambiar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function BalanceCard({ balance, network, onRefresh }: { balance: string; network: Network; onRefresh: () => void }) {
  // Tarjeta que muestra el balance en TON y un botón para refrescar.
  // En producción, el símbolo y precisión pueden variar según el token.
  return (
    <div className="rounded-2xl border border-zinc-200/60 bg-white/70 p-6 shadow-sm backdrop-blur-md dark:border-zinc-800/60 dark:bg-zinc-900/50">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-sm text-zinc-500 dark:text-zinc-400">Balance ({network})</div>
          <div className="mt-1 text-4xl font-semibold tracking-tight">{balance} TON</div>
        </div>
        <button
          onClick={onRefresh}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.99]"
        >
          Refrescar
        </button>
      </div>
    </div>
  )
}

function ActionsGrid({ onCreate, onCreateHD, onSend }: { onCreate: () => void; onCreateHD: () => void; onSend: () => void }) {
  // Acciones comunes de una wallet: crear cuenta simple/HD y enviar fondos.
  const Item = ({ title, desc, onClick, icon }: { title: string; desc: string; onClick: () => void; icon: string }) => (
    <button
      onClick={onClick}
      className="group flex flex-col items-start gap-2 rounded-2xl border border-zinc-200/60 bg-white/70 p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800/60 dark:bg-zinc-900/50"
    >
      <div className="flex items-center gap-2">
        <span className="size-9 rounded-xl bg-indigo-600/10 text-indigo-600 ring-1 ring-inset ring-indigo-600/20 transition group-hover:bg-indigo-600/20 group-hover:text-indigo-700 dark:text-indigo-400 dark:ring-indigo-400/20" aria-hidden>
          <span className="sr-only">icon</span>
        </span>
        <span className="font-medium">{title}</span>
      </div>
      <span className="text-sm text-zinc-500 dark:text-zinc-400">{desc}</span>
    </button>
  )

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Item title="Crear Wallet" desc="Clave única (simple)" onClick={onCreate} icon="plus" />
      <Item title="Crear Wallet HD" desc="Derivación desde una semilla" onClick={onCreateHD} icon="layers" />
      <Item title="Enviar TON" desc="Transferencias rápidas" onClick={onSend} icon="send" />
      <Item title="Ver Actividad" desc="Historial de movimientos" onClick={() => {}} icon="list" />
    </div>
  )
}

function ActivityList({ items }: { items: ActivityItem[] }) {
  // Lista de actividad simulada. En una app real, puede venir de un indexer.
  return (
    <div className="rounded-2xl border border-zinc-200/60 bg-white/70 p-5 shadow-sm backdrop-blur-md dark:border-zinc-800/60 dark:bg-zinc-900/50">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-base font-semibold tracking-tight">Actividad reciente</h3>
        <button className="rounded-lg px-3 py-1.5 text-sm text-zinc-600 transition hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800">Ver todo</button>
      </div>
      <ul className="divide-y divide-zinc-200/60 dark:divide-zinc-800/60">
        {items.map((tx) => (
          <li key={tx.id} className="flex items-center justify-between gap-3 py-3">
            <div className="flex items-center gap-3">
              <span
                aria-hidden
                className={`size-9 rounded-xl ring-1 ring-inset ${
                  tx.type === 'send'
                    ? 'bg-rose-500/10 text-rose-600 ring-rose-600/20 dark:text-rose-400'
                    : 'bg-emerald-500/10 text-emerald-600 ring-emerald-600/20 dark:text-emerald-400'
                }`}
              />
              <div className="min-w-0">
                <div className="text-sm font-medium">
                  {tx.type === 'send' ? 'Envío' : 'Recepción'} • {tx.amount} TON
                </div>
                <div className="truncate text-xs text-zinc-500 dark:text-zinc-400">{tx.address}</div>
              </div>
            </div>
            <div className="text-right text-xs">
              <div
                className={`inline-flex items-center rounded-full px-2 py-0.5 font-medium ${
                  tx.status === 'confirmed'
                    ? 'bg-emerald-500/10 text-emerald-600'
                    : tx.status === 'pending'
                    ? 'bg-amber-500/10 text-amber-600'
                    : 'bg-rose-500/10 text-rose-600'
                }`}
              >
                {tx.status}
              </div>
              <div className="mt-1 text-zinc-500 dark:text-zinc-400">{tx.date}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Footer() {
  return (
    <footer className="mt-8 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
      <span>© {new Date().getFullYear()} CafeTech • Workshop TON</span>
      <a className="underline-offset-4 hover:underline" href="https://docs.ton.org/" target="_blank">Docs TON</a>
    </footer>
  )
}

// ---------------------------
// Modales (UI)
// ---------------------------

function Modal({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  // Componente de modal accesible básico con overlay.
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 grid place-items-center p-4"
      aria-labelledby="modal-title"
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-zinc-200/60 bg-white p-5 shadow-lg dark:border-zinc-800/60 dark:bg-zinc-900">
        <div className="mb-3 flex items-center justify-between">
          <h2 id="modal-title" className="text-lg font-semibold tracking-tight">{title}</h2>
          <button onClick={onClose} aria-label="Cerrar" className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

function CreateWalletModal({ onClose }: { onClose: () => void }) {
  // Modal con pestañas para crear wallet simple o HD. Es didáctico: no genera claves.
  const [tab, setTab] = useState<'simple' | 'hd'>('simple')
  return (
    <Modal title="Crear wallet" onClose={onClose}>
      <div className="mb-4 inline-flex rounded-xl border border-zinc-200 p-1 text-sm dark:border-zinc-800">
        <button
          onClick={() => setTab('simple')}
          className={`rounded-lg px-3 py-1.5 ${tab === 'simple' ? 'bg-zinc-100 dark:bg-zinc-800' : ''}`}
        >
          Simple
        </button>
        <button
          onClick={() => setTab('hd')}
          className={`rounded-lg px-3 py-1.5 ${tab === 'hd' ? 'bg-zinc-100 dark:bg-zinc-800' : ''}`}
        >
          HD
        </button>
      </div>
      {tab === 'simple' ? (
        <form
          className="space-y-3"
          // En producción: generarías una clave privada y derivarías la dirección.
          onSubmit={(e) => {
            e.preventDefault()
            onClose()
          }}
        >
          <label className="block text-sm">
            <span className="text-zinc-600 dark:text-zinc-300">Nombre de la cuenta (opcional)</span>
            <input className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900" placeholder="Cuenta 1" />
          </label>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Al confirmar, se creará una wallet simple. Más adelante conectarás la generación de claves y dirección.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl px-3 py-2 text-sm">Cancelar</button>
            <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">Crear</button>
          </div>
        </form>
      ) : (
        <form
          className="space-y-3"
          // En producción: usarías un mnemonic/seed y derivación HD para múltiples cuentas.
          onSubmit={(e) => {
            e.preventDefault()
            onClose()
          }}
        >
          <label className="block text-sm">
            <span className="text-zinc-600 dark:text-zinc-300">Semilla (mnemonic)</span>
            <textarea className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900" placeholder="palabra1 palabra2 ... palabra24" rows={3} />
          </label>
          <label className="block text-sm">
            <span className="text-zinc-600 dark:text-zinc-300">Índice de cuenta</span>
            <input type="number" min={0} defaultValue={0} className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900" />
          </label>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Esto es una vista pedagógica. La derivación real HD se implementará con las librerías de TON y BIP39.
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={onClose} className="rounded-xl px-3 py-2 text-sm">Cancelar</button>
            <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">Derivar</button>
          </div>
        </form>
      )}
    </Modal>
  )
}

function SendTxModal({ network, onClose }: { network: Network; onClose: () => void }) {
  // Modal para componer una transacción. Solo valida mínimamente el formulario.
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [memo, setMemo] = useState('')
  const [feeTier, setFeeTier] = useState<'low' | 'medium' | 'high'>('medium')

  const canSubmit = to.trim().length > 0 && Number(amount) > 0

  return (
    <Modal title={`Enviar TON (${network})`} onClose={onClose}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          // Aquí conectarías con el SDK para firmar/enviar la transacción.
          onClose()
        }}
      >
        <label className="block text-sm">
          <span className="text-zinc-600 dark:text-zinc-300">Para (dirección TON)</span>
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
            placeholder="Ej: UQxxxxxxxx..."
            required
          />
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-zinc-600 dark:text-zinc-300">Monto (TON)</span>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              type="number" min={0} step={0.000001}
              className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
              placeholder="0.00"
              required
            />
          </label>
          <label className="block text-sm">
            <span className="text-zinc-600 dark:text-zinc-300">Tarifa</span>
            <select
              value={feeTier}
              onChange={(e) => setFeeTier(e.target.value as 'low' | 'medium' | 'high')}
              className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
            </select>
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-zinc-600 dark:text-zinc-300">Memo (opcional)</span>
          <input
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
            placeholder="Descripción de la transferencia"
          />
        </label>
        <div className="flex justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="rounded-xl px-3 py-2 text-sm">Cancelar</button>
          <button
            type="submit"
            disabled={!canSubmit}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            Enviar
          </button>
        </div>
      </form>
    </Modal>
  )
}


// ---------------------------
// Secciones Inline (sin popups)
// ---------------------------

function CardFrame({ title, subtitle, highlight, children }: { title: string; subtitle?: string; highlight?: boolean; children: React.ReactNode }) {
  // Contenedor reutilizable para tarjetas con estilo consistente y opción de resaltar
  return (
    <section
      className={`rounded-2xl border p-5 shadow-sm backdrop-blur-md transition-all ${
        highlight ? 'ring-2 ring-indigo-500/50' : ''
      } border-zinc-200/60 bg-white/70 dark:border-zinc-800/60 dark:bg-zinc-900/50`}
    >
      <header className="mb-3">
        <h3 className="text-base font-semibold tracking-tight">{title}</h3>
        {subtitle && <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
      </header>
      {children}
    </section>
  )
}

function CreateWalletSimpleCard({ highlight }: { highlight?: boolean }) {
  // UI pedagógica para crear una wallet simple (sin lógica real de claves)
  return (
    <CardFrame
      title="Crear wallet simple"
      subtitle="Clave privada única. En la integración real aquí se generará la clave y la dirección."
      highlight={highlight}
    >
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          // Aquí conectarás la generación de clave privada y dirección (SDK TON)
        }}
      >
        <label className="block text-sm">
          <span className="text-zinc-600 dark:text-zinc-300">Nombre de la cuenta (opcional)</span>
          <input
            className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
            placeholder="Cuenta 1"
          />
        </label>
        <div className="flex justify-end">
          <button type="submit" className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500">
            Crear
          </button>
        </div>
      </form>
    </CardFrame>
  )
}

function CreateWalletHDCard({ highlight }: { highlight?: boolean }) {
  // Vista didáctica para semilla y derivación HD (sin BIP39 real)
  const [seed, setSeed] = useState<string>('')
  const [visible, setVisible] = useState<boolean>(false)
  const [index, setIndex] = useState<number>(0)

  // Genera una frase mnemónica FALSA de 24 palabras para fines educativos
  const generateMnemonicFake = (count = 24) => {
    const wordlist = [
      'cafe','tech','ton','block','chain','nodo','llave','firma','hash','balanza','token','seguro','clave','red','prueba','main','trans','memo','contrato','cartera','cuenta','indice','semilla','luz','nube','dado','sol','luna','mar','rio','bosque','ave','metal','fuego','viento','tierra','código','dato','valor','mercado','rápido','lento','fuerte','suave','brillo','sombra','norte','sur','este','oeste','azul','verde','rojo','gris','negro','blanco','dorado','plata','naranja','morado'
    ]
    const pick = () => wordlist[Math.floor(Math.random() * wordlist.length)]
    return Array.from({ length: count }, pick).join(' ')
  }

  const copySeed = async () => {
    try { await navigator.clipboard.writeText(seed) } catch {}
  }

  return (
    <CardFrame
      title="Crear wallet HD"
      subtitle="Deriva múltiples cuentas desde una semilla. La frase aquí es simulada (no uses en producción)."
      highlight={highlight}
    >
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSeed(generateMnemonicFake())}
            className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-sm text-indigo-700 hover:bg-indigo-100 dark:border-indigo-900/50 dark:bg-indigo-950/40 dark:text-indigo-300"
          >
            Generar frase semilla (24)
          </button>
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            className="rounded-xl border border-zinc-200 px-3 py-1.5 text-sm hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
          >
            {visible ? 'Ocultar' : 'Mostrar'}
          </button>
          <button
            type="button"
            onClick={copySeed}
            disabled={!seed}
            className="rounded-xl bg-zinc-900 px-3 py-1.5 text-sm text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-200 dark:text-zinc-900 dark:hover:bg-zinc-100"
          >
            Copiar
          </button>
        </div>
        <p className="text-xs text-amber-600 dark:text-amber-400">Advertencia: Esta frase es solo para demo. No almacenes fondos reales.</p>
        <label className="block text-sm">
          <span className="text-zinc-600 dark:text-zinc-300">Semilla (mnemonic)</span>
          <textarea
            value={seed}
            onChange={(e) => setSeed(e.target.value)}
            className={`mt-1 w-full rounded-xl border bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-zinc-900 ${
              visible ? 'border-zinc-300 dark:border-zinc-700' : 'border-zinc-300 dark:border-zinc-700 blur-sm select-none'
            }`}
            placeholder="palabra1 palabra2 ... palabra24"
            rows={3}
          />
        </label>
        <label className="block text-sm">
          <span className="text-zinc-600 dark:text-zinc-300">Índice de cuenta</span>
          <input
            type="number"
            min={0}
            value={index}
            onChange={(e) => setIndex(Number(e.target.value))}
            className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="rounded-xl border px-3 py-2 text-sm hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
            onClick={() => { setSeed(''); setIndex(0) }}
          >
            Limpiar
          </button>
          <button
            type="button"
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            onClick={() => {
              // Aquí conectarás derivación HD real (BIP39/BIP44 y libs de TON)
              console.log('Derivar cuenta HD', { seed, index })
            }}
          >
            Derivar
          </button>
        </div>
      </div>
    </CardFrame>
  )
}

function SendTxCard({ network, highlight }: { network: Network; highlight?: boolean }) {
  // Formulario inline para componer una transacción (solo UI)
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [memo, setMemo] = useState('')
  const [feeTier, setFeeTier] = useState<'low' | 'medium' | 'high'>('medium')
  const canSubmit = to.trim().length > 0 && Number(amount) > 0

  return (
    <CardFrame title={`Enviar TON (${network})`} subtitle="Firma y envío se conectarían con el SDK de TON." highlight={highlight}>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault()
          // Aquí conectarías con el SDK para firmar/enviar la transacción.
          console.log('Enviar TX', { network, to, amount, memo, feeTier })
        }}
      >
        <label className="block text-sm">
          <span className="text-zinc-600 dark:text-zinc-300">Para (dirección TON)</span>
          <input
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
            placeholder="Ej: UQxxxxxxxx..."
            required
          />
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block text-sm">
            <span className="text-zinc-600 dark:text-zinc-300">Monto (TON)</span>
            <input
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              type="number" min={0} step={0.000001}
              className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
              placeholder="0.00"
              required
            />
          </label>
          <label className="block text-sm">
            <span className="text-zinc-600 dark:text-zinc-300">Tarifa</span>
            <select
              value={feeTier}
              onChange={(e) => setFeeTier(e.target.value as 'low' | 'medium' | 'high')}
              className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
            >
              <option value="low">Baja</option>
              <option value="medium">Media</option>
              <option value="high">Alta</option>
            </select>
          </label>
        </div>
        <label className="block text-sm">
          <span className="text-zinc-600 dark:text-zinc-300">Memo (opcional)</span>
          <input
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
            placeholder="Descripción de la transferencia"
          />
        </label>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!canSubmit}
            className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            Enviar
          </button>
        </div>
      </form>
    </CardFrame>
  )
}

function NetworkRpcPanel({ network, rpc, onChange }: { network: Network; rpc: RpcState; onChange: (s: RpcState) => void }) {
  // Permite configurar un endpoint RPC por red. Esto no realiza llamadas reales aquí.
  const cfg = rpc[network]

  const isValidUrl = (value: string) => {
    if (!value) return true
    try { new URL(value); return true } catch { return false }
  }

  const setCfg = (patch: Partial<RpcConfig>) => {
    const updated = { ...cfg, ...patch }
    onChange({ ...rpc, [network]: updated })
  }

  const setDefaults = () => {
    if (network === 'testnet') {
      setCfg({ url: 'https://testnet.toncenter.com/api/v2/jsonRPC', apiKey: '' })
    } else {
      setCfg({ url: 'https://toncenter.com/api/v2/jsonRPC', apiKey: '' })
    }
  }

  return (
    <CardFrame
      title="Red y RPC"
      subtitle="Selecciona la red y configura el endpoint RPC y API Key si tu proveedor lo requiere."
    >
      <div className="space-y-3">
        <div className="text-sm text-zinc-600 dark:text-zinc-300">Red activa: <span className="font-medium uppercase">{network}</span></div>
        <label className="block text-sm">
          <span className="text-zinc-600 dark:text-zinc-300">RPC URL</span>
          <input
            value={cfg.url}
            onChange={(e) => setCfg({ url: e.target.value })}
            className={`mt-1 w-full rounded-xl border bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-zinc-900 ${
              isValidUrl(cfg.url) ? 'border-zinc-300 dark:border-zinc-700' : 'border-rose-400 focus:ring-rose-500 dark:border-rose-500'
            }`}
            placeholder="https://..."
          />
        </label>
        <label className="block text-sm">
          <span className="text-zinc-600 dark:text-zinc-300">API Key (opcional)</span>
          <input
            value={cfg.apiKey}
            onChange={(e) => setCfg({ apiKey: e.target.value })}
            className="mt-1 w-full rounded-xl border border-zinc-300 bg-white p-2 outline-none focus:ring-2 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900"
            placeholder="tu-api-key"
          />
        </label>
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={setDefaults}
            className="rounded-xl border px-3 py-1.5 text-sm hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-800"
          >
            Usar valores por defecto
          </button>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">Los valores se guardan localmente en tu navegador.</span>
        </div>
      </div>
    </CardFrame>
  )
}
