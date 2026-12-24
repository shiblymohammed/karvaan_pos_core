<div align="center">

# Karvaan POS — Core Edition

**Zero-latency, offline-first, real-time restaurant POS platform for desktop, web, mobile, and kitchen displays.**

[![Node.js](https://img.shields.io/badge/Node.js-22.12%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-12-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=0f172a)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-SQLite%20(WAL)-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io/)
[![Tauri](https://img.shields.io/badge/Desktop-Tauri%20(Windows)-FFC131?logo=tauri&logoColor=0f172a)](https://tauri.app/)
[![Capacitor](https://img.shields.io/badge/Mobile-Capacitor%20Android-119EFF?logo=capacitor&logoColor=white)](https://capacitorjs.com/)
[![Verify POS](https://github.com/shiblymohammed/karvaan_pos_core/actions/workflows/verify.yml/badge.svg)](https://github.com/shiblymohammed/karvaan_pos_core/actions/workflows/verify.yml)

[Features](#-core-features) • [Architecture](#-architecture) • [Quick Start](#-local-development) • [Roles](#-role-based-access-control) • [Deployment](#-building--deployment) • [Testing](#-verification--testing) • [Docs](#-documentation)

</div>

---

## Overview

**Karvaan POS** is a full-stack, multi-tenant restaurant Point of Sale system engineered for high-throughput dining, QSR, and cloud-kitchen operations. It pairs a **React + TypeScript** operational UI with a **NestJS + Prisma + SQLite (WAL)** backend, real-time **Socket.IO** synchronization, an offline-safe IndexedDB write queue, a **Tauri Windows desktop installer** bundling the backend, a **Capacitor Android app** for waiters/riders, and a standalone **durable print agent** for ESC/POS thermal receipt and kitchen printers.

---

## ✨ Core Features

- **POS Billing & Checkout** — Fast item search, category tiles, variants & add-ons, combo studio, parked/held orders, manager-authorized voids/refunds, configurable GST/VAT & surcharges, and **split payments** (Cash, Card, UPI, Ledger).
- **Floor Plan & Table Management** — Multi-floor zones (Indoor, VIP, Patio) with per-floor surcharges, live table occupancy, table transfers, and QR menu ordering preview.
- **Real-Time Kitchen Display System (KDS) & Order TV** — Instant WebSocket KOT firing, status progression (`PENDING` → `PREPARING` → `READY`), and a customer-facing Order Queue TV with promotional carousels.
- **Parcel & Delivery Dispatch** — Dedicated parcel board, delivery dispatch tracking, rider assignment, COD collection, and rider cash remittance settlement.
- **Inventory, Recipes & Waste Tracking** — Ingredient stock management, recipe-based automatic stock deduction, unit-converted purchase order (PO) intake, waste logging, and manager stock-shortage approvals.
- **Customer Ledger (Khata)** — Credit accounts, running balances, partial/full settlements, and accurate ledger refund reversals.
- **Durable Thermal Printing** — Network TCP (port 9100), Bluetooth/USB, and a downloadable Windows Print Agent (`karvaan-print-agent.zip`) with job claiming, retries, logo bitmap rendering, and automatic KOT/receipt printing.
- **Offline-First Reliability** — Writes are persisted to IndexedDB before dispatch and cleared only after server acknowledgment, with deterministic IDs on retry and a reviewable Pending Actions banner.
- **Multi-Tenant & Cloud Sync** — Super Admin tenant provisioning, Owner multi-branch dashboard, tenant-scoped backups, and cursor-based cloud replication.

---

## 🏗 Architecture

```mermaid
flowchart LR
    subgraph Clients["Terminals & Displays"]
        WEB["Web / PWA<br/>(Cashier, Admin, KDS, Order TV)"]
        DESK["Windows Desktop App<br/>(Tauri + Bundled Backend)"]
        AND["Android App<br/>(Capacitor — Waiter & Rider)"]
        PA["Print Agent<br/>(Windows ESC/POS Worker)"]
    end

    subgraph Core["Karvaan Backend (Port 3001)"]
        API["NestJS 12 REST API<br/>(JWT + Throttler + DTO Validation)"]
        WS["Socket.IO Gateway<br/>(KDS, Tables, Inventory, Billing)"]
        DB[("SQLite (WAL Mode)<br/>via Prisma")]
    end

    CLOUD["Cloud VPS (Optional)<br/>Docker Compose + Nginx"]

    WEB <-->|HTTP / WS| API
    WEB <-->|Realtime| WS
    DESK <-->|Localhost| API
    AND <-->|LAN / HTTPS| API
    PA -->|Claim & Report Print Jobs| API
    API --> DB
    WS --> DB
    Core -.->|Signed Cloud Sync| CLOUD
```

---

## 👥 Role-Based Access Control

| Role | Primary Screens | Capabilities |
| :--- | :--- | :--- |
| **`SUPER_ADMIN`** | Super Admin Portal | Provision restaurants & owners, manage subscriptions, platform-wide monitoring |
| **`OWNER`** | Owner Dashboard | Multi-branch overview, branch KPIs, create/manage restaurant admin accounts |
| **`REST_ADMIN` / `ADMIN`** | Full POS + Admin Portal | Full store operations, Menu, Combos, Tables, Staff, Inventory, Ledger, Printers, Tax & Store Settings |
| **`MANAGER`** | Full POS + Admin Portal | Operational oversight, Dashboard analytics, voids/refunds authorization, stock approvals |
| **`CASHIER`** | POS, Tables, Parcel, Delivery | Billing counter, split payments, pre-bills, order parking, shift cash handling |
| **`WAITER`** | POS, Tables, KDS, Order TV | Table order entry, firing KOTs, table status updates |
| **`KITCHEN`** | Kitchen Display (KDS) | View incoming KOTs and mark tickets preparing/ready |
| **`DELIVERY`** | Delivery Dispatch | Assigned deliveries, status updates, COD collection & remittance |

---

## 🛠 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, TypeScript 5, Vite, Tailwind CSS, Zustand, React Router 7, Framer Motion, Recharts, Leaflet, Socket.IO Client, IndexedDB (`idb`), Vite PWA |
| **Backend** | NestJS 12, TypeScript, Prisma 5, SQLite (WAL mode, `busy_timeout=30s`), Passport JWT, `bcryptjs`, `class-validator`, `@nestjs/schedule`, `@nestjs/throttler`, `pngjs`, Cloudinary |
| **Desktop** | Tauri (Rust + WebView2) in `desktopApp/` |
| **Mobile** | Capacitor 8 (Android) in `frontend/android/` |
| **Printing** | Node.js durable print worker + PowerShell ESC/POS transport in `print-agent/` |
| **Deployment** | Docker Compose, Nginx reverse proxy, GitHub Actions CI |

---

## 📂 Repository Structure

```text
karvaan_pos_core/
├── backend/                 # NestJS 12 API, Socket.IO gateway, Prisma schema & tests
│   ├── prisma/              # schema.prisma, migrations, seed.ts
│   ├── src/                 # auth, backup, billing, history, kds, printer, settings, sync, tenant, upload
│   └── test/                # HTTP, WebSocket, and browser storage regression suite (132 tests)
├── frontend/                # React + Vite + Tailwind POS & portals
│   ├── android/             # Capacitor Android project
│   └── src/                 # screens/, components/, store/, services/
├── desktopApp/              # Tauri Windows desktop wrapper & installer build scripts
├── print-agent/             # Standalone durable ESC/POS print worker + Windows installer
├── scripts/                 # Cloud deploy, cloud backup, Windows firewall & backend scripts
├── docs/                    # Architecture, installation, cloud deployment, printing & upgrade guides
├── docker-compose.yml       # Production Cloud VPS stack (backend + nginx frontend)
└── .github/workflows/       # CI verification pipeline (lint, audit, build, tests, docker smoke test)
```

---

## 🚀 Local Development

### Prerequisites

- **Node.js `22.12+`** (recommended: Node 22 LTS)
- **npm** (use `npm ci` for reproducible installs)
- Optional: **Docker** (for cloud container testing), **Rust + MSVC Build Tools** (for Tauri Windows builds), **Android Studio** (for Capacitor APK builds)

### 1. Install Dependencies

```bash
# Backend
cd backend
npm ci

# Frontend
cd ../frontend
npm ci
```

### 2. Configure Environment & Database

```bash
cd backend
cp .env.example .env
npm run prisma:generate
npm run prisma:push
npm run seed
```

### 3. Run Locally

Open two terminals:

```bash
# Terminal 1 — Backend API & WebSocket server (http://localhost:3001)
cd backend
npm run start:dev
```

```bash
# Terminal 2 — Frontend Vite dev server (http://localhost:5173)
cd frontend
npm run dev
```

Then open **`http://localhost:5173`** in your browser. The Vite dev server automatically proxies API routes and `/socket.io` to `http://localhost:3001`.

> **Runtime Database Location:**
> - In **local development**, the backend uses `backend/prisma/dev.db`.
> - In **Windows Desktop (`KARVAAN_DESKTOP=true`)**, the backend stores runtime data in `%APPDATA%\KarvaanPOS\dev.db`, automatically backing up the database before applying schema upgrades.
> - In **Cloud (`IS_CLOUD=true`)**, the backend uses `DATABASE_URL` (relative SQLite paths resolve from `backend/prisma`).

---

## ⚙️ Environment Variables

### Local Backend (`backend/.env`)

| Variable | Default | Description |
| :--- | :--- | :--- |
| `DATABASE_URL` | `file:./dev.db` | Prisma SQLite connection URL |
| `PORT` | `3001` | Backend HTTP & WebSocket port |
| `IS_CLOUD` | `false` | Set `true` for VPS/Docker cloud deployments |
| `JWT_SECRET` | *(auto-generated locally)* | Private signing secret (**mandatory** when `IS_CLOUD=true`) |
| `CORS_ORIGIN` | `*` | Comma-separated allowed CORS origins |
| `BODY_LIMIT` | `10mb` | Max JSON/URL-encoded request body size |
| `RESTAURANT_ID` | — | Restaurant UUID for outbound cloud sync |
| `VPS_SYNC_URL` | — | Target cloud server URL for sync |
| `CLOUD_SYNC_API_KEY` | — | Private per-restaurant sync API key (client) |
| `CLOUD_SYNC_KEYS` | `{}` | JSON map of `{"<restaurantId>": "<apiKey>"}` (cloud receiver) |
| `CLOUDINARY_URL` | — | Optional Cloudinary URL for receipt/menu image uploads |

### Cloud Production (`.env` from `.env.production.example`)

Configure `PORT_HTTP`, `JWT_SECRET`, `SUPER_ADMIN_USERNAME`, `SUPER_ADMIN_PASSWORD`, and optionally `CLOUD_SYNC_KEYS` and `CLOUDINARY_URL`.

---

## ✅ Verification & Testing

Both `backend` and `frontend` dependencies must be installed before running the full suite.

```bash
# Backend regression suite (132 tests: HTTP, WebSocket, SQLite upgrades, backups, browser storage harness)
cd backend
npm test

# Print agent recovery & transport tests
node --test print-agent/test/*.test.cjs

# TypeScript & linting checks
cd backend && npm run lint && npm run build
cd ../frontend && npm run lint && npm run build
```

CI runs all of the above plus `npm audit --omit=dev --audit-level=high`, `karvaan-print-agent.zip` verification, shell script checks, and a full `docker compose` startup + login + backup smoke test via [`.github/workflows/verify.yml`](.github/workflows/verify.yml).

---

## 📦 Building & Deployment

### Cloud VPS (Docker Compose)

```bash
cp .env.production.example .env
# Edit .env and set a strong JWT_SECRET and SUPER_ADMIN_PASSWORD
docker compose up -d --build
```

- Health check: `GET http://localhost:${PORT_HTTP:-80}/health`
- Automated backup script: `bash scripts/backup-cloud.sh`
- Full walkthrough: [`docs/CLOUD_DEPLOYMENT_GUIDE.md`](docs/CLOUD_DEPLOYMENT_GUIDE.md)

### Windows Desktop Installer (Tauri)

```bash
cd frontend
npm run tauri:build
```

Bundles both the frontend and backend runtime into a Windows installer (excluding developer `.env` files). Provision a clean database template with private credentials before distribution.

### Android APK (Capacitor)

```bash
cd frontend
npm run cap:sync
npm run cap:open
```

Android tablets and phones connect to the cashier PC (`http://<cashier-PC-IP>:3001`) over LAN or directly to your cloud VPS over HTTPS. On Windows, open port `3001` for LAN devices using `scripts/setup-firewall.ps1`.

### Windows Print Agent

Running `npm run dev` or `npm run build` in `frontend/` automatically packages `frontend/public/karvaan-print-agent.zip` (served at `/karvaan-print-agent.zip`), which includes `install-windows.ps1` and `SETUP.txt` for pairing local thermal printers.

---

## 🔄 Offline Queue, Cloud Sync & Backups

- **Pending Writes:** Device writes are queued in IndexedDB before sending and removed only after server acknowledgment. Retries preserve bill and KOT identifiers; rejected writes stay visible in the **Pending Actions** banner for manual review.
- **Tenant & Cashier Scoping:** Queued actions are bound to their originating server URL, restaurant ID, and cashier login. Unowned legacy entries never replay under another user.
- **Cloud Sync:** Requires `RESTAURANT_ID`, `VPS_SYNC_URL`, and a private `CLOUD_SYNC_API_KEY` locally, paired with per-restaurant keys in `CLOUD_SYNC_KEYS` on the cloud receiver. Use one authoritative operational backend per restaurant; timestamp replication cannot safely merge simultaneous financial writes across independent databases.
- **Backups:** Single-restaurant deployments produce consistent, compressed SQLite WAL snapshots; shared multi-tenant databases export only the requesting tenant as compressed JSON.

---

## 📚 Documentation

| Guide | Description |
| :--- | :--- |
| [`docs/INSTALLATION_GUIDE.md`](docs/INSTALLATION_GUIDE.md) | Local, LAN, desktop, and tablet deployment modes & recovery |
| [`docs/CLOUD_DEPLOYMENT_GUIDE.md`](docs/CLOUD_DEPLOYMENT_GUIDE.md) | Linux VPS setup with Docker Compose, HTTPS, and backups |
| [`docs/PRINTING_WORKFLOW.md`](docs/PRINTING_WORKFLOW.md) | Thermal receipt/KOT printer architecture and Print Agent setup |
| [`docs/WORKFLOW_UPGRADE.md`](docs/WORKFLOW_UPGRADE.md) | Safe database and application upgrade checklist |
| [`docs/PRD.md`](docs/PRD.md) | Product requirements and system specifications |

---

## 📄 License

MIT
