# Workshop TON Wallet — Comunidad CafeTech

Repositorio oficial del workshop de la Comunidad CafeTech dictado por Stiven Loaiza.

El objetivo es adentrarse en la blockchain de TON (The Open Network) y, de forma práctica, construir una wallet descentralizada inspirada en MetaMask. Durante el taller aprenderás a:

- Crear una wallet sencilla.
- Crear una wallet HD (Hierarchical Deterministic) a partir de una semilla.
- Consultar saldo en la blockchain de TON.
- Enviar transacciones.
- Configurar y alternar entre redes Testnet y Mainnet.

---

## Requisitos previos

- Node.js 18+ y npm/pnpm/yarn instalado.
- Editor de código (VS Code recomendado).
- Conocimientos básicos de TypeScript/JavaScript.
- Curiosidad por TON y conceptos cripto como llaves, semillas y direcciones.

Opcional (para proveedores API):
- Una API key de un proveedor de TON (por ejemplo, Toncenter) para consultas en Mainnet/Testnet.

---

## Instalación y ejecución del proyecto

Este repositorio ya es un proyecto Next.js configurado para el workshop.

1. Instala dependencias:
   ```bash
   npm install
   # o
   pnpm install
   # o
   yarn
   ```

2. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   # o pnpm dev / yarn dev / bun dev
   ```

3. Abre http://localhost:3000 en tu navegador.

---

## Qué construiremos

Una wallet didáctica con funcionalidades clave:

- Onboarding y creación de cuentas:
  - Wallet simple (clave privada única).
  - Wallet HD (múltiples cuentas derivadas de una única semilla mnemonic).
- Exploración de la red:
  - Consultar balance de una dirección en TON.
  - Enviar transacciones (transferencias de TON) con confirmaciones básicas.
- Configuración de red:
  - Cambio rápido entre Testnet y Mainnet.
  - Posible uso de endpoints configurables por entorno.

Nota: El foco del workshop es el ecosistema TON y sus herramientas. El front es un medio didáctico para visualizar los flujos.

---

## Mini‑guía: Crear un proyecto Next.js (si quisieras iniciar desde cero)

Aunque en este repo ya tienes la base, si deseas repetir el proceso:

1. Crear el proyecto con el CLI oficial:
   ```bash
   npx create-next-app@latest tu-app
   ```

2. Sigue el asistente (TypeScript recomendado). Para más detalles y mejores prácticas, lo mejor es consultar la documentación oficial:
   - Documentación Next.js: https://nextjs.org/docs
   - Tutorial interactivo: https://nextjs.org/learn

3. Ejecuta en desarrollo:
   ```bash
   cd tu-app
   npm run dev
   ```

---

## Prompts para generar el front con IA

Como el workshop se centra en herramientas TON más que en frontend, a continuación tienes prompts listos para que una IA te genere las vistas y estructura base. Puedes pegarlos en tu asistente favorito.

1. Prompt — Home de la wallet (solo vista)

   Crea un home solo la vista en este proyesto de NextJS de una Crypto Wallet de la comunidad de CafeTech, debe uedar algo similar a metamask para de forma didáctica mostrar en un workshop: creación de cuentas(wallets), envío de transacciones y consulta de saldo en la blockchain de TON, tambien debe permitir seleccionar o configurar la red (testnet-mainnet).
   Utiliza altos estándares estéticos, buenas practicas y guías graficas acordes al 2025.
   Explica el codigo en español en comentarios de forma clara y didactica.

2. Prompt — Lógica separada y enlazada a la vista

   Crear un archivo separado para la lógica de programación, crea los metodos o funciones necesarios y vinculalos con la vista, comenta explicando cual es el objetivo de cada función.

---

## Recursos útiles sobre TON

- Documentación de TON: https://docs.ton.org/
- Explorador (Mainnet): https://tonscan.org/
- Explorador (Testnet): https://testnet.tonscan.org/
- Toncenter API: https://toncenter.com/
- Bip44 coin type: https://github.com/satoshilabs/slips/blob/master/slip-0044.md
- Faucet TON: https://faucet.chainstack.com/ton-testnet-faucet
---

## Créditos

- Comunidad: CafeTech
- Instructor: Stiven Loaiza

¡Disfruta el workshop y construyamos en TON! 💙
