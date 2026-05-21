# Monte Universo Blueprint

## Overview
Monte Universo Hub is a high-fidelity astrophotography workshop companion app. It provides real-time telemetry, weather updates, task management, and a robust gamification system with physical rewards. The system operates natively via Vite/PWA on Firebase.

## Application Architecture
- **Framework:** HTML5 / Modern JavaScript (ES Modules).
- **Build System:** **Vite** with `vite-plugin-pwa` deployed via Firebase Hosting.
- **Styling:** **Tailwind CSS v4** (Native CSS variables & @theme).
- **Icons:** **Lucide Icons** (CDN).
- **Backend/Hosting:** **Firebase Firestore** & **Firebase Storage**.
- **State Management:** LocalStorage persistence with real-time sync to Firestore (`students` collection).

## Core Modules & Features
### 1. Dashboard (Avisos do Dia)
- Real-time countdown to expedition events.
- Daily agenda checklist pulled directly from the Admin Hub.
- Immediate access to critical "Daily Briefings" and real-time push banners from the Instructor.

### 2. Tab: Missões (Gamificação)
- **Patentes (Eixo A):** Gralha-Azul, Araucária Real, Lobo-Guará, Onça-Parda.
- **Maestrias (Eixo B):** Olho de Falcão, Guardião da Lente, Desbravador do Gelo, Guardião da Mantiqueira, Chave do Universo (Supremo).
- **Sistema de Recompensas:** Physical/digital rewards management:
    - **Adesivos Físicos:** Unlocked at Gralha-Azul.
    - **Certificado Digital:** PDF generation using `report.js` and `jspdf`.
    - **Mentoria VIP:** WhatsApp integration for 1900+ points.
    - **Fine Art Print:** Professional 60x90 print request for 100% completion.

### 3. Remote Validation Flow (The Core Mechanic)
- **Capture:** Students use the in-app camera or "Upload from Gallery".
- **Briefing:** A modal shows the target and requirements.
- **Preview & Submit:** The photo is uploaded to Firebase Storage and a record is created in the `validacoes` collection.
- **Approval:** The instructor reviews the pending validation in the Admin Hub (with zoom capabilities).
- **Sync:** Once approved, the student's `gamificationState` triggers a UI refresh, giving them points and instantly syncing the new score back to Firestore.

### 4. Admin Hub (`admin.html`)
- **Protected Route:** Accessed via PIN entry (`2026`).
- **Student Management:** Create accounts, auto-generate passwords, and send WhatsApp links.
- **Validation Station:** Approve/reject student photos in real-time. Includes full-screen image zoom.
- **Leaderboard (Ranking):** Real-time descending list of students and their validated points.
- **Sky Status:** Master switches to change the global UI theme of all students depending on the weather (Clear, Clouds, Rain).
- **Agenda Manager:** Edit the 3-day itinerary remotely.

### 5. Tab: Lua & Clima
- **Moon:** Static, highly realistic generated Moon (`lua_real.png`) avoiding external Wikimedia dependency/blocks. Includes Focus Assist HUD.
- **Weather:** Real-time visibility and temperature updates.

## Current Progress (State: PERFECT & STABLE)
- [x] Implement Admin Hub with live Firestore listeners.
- [x] Build Remote Validation (Instructor-led) workflow.
- [x] Fix Ranking sync (student `pts` now syncs properly to DB).
- [x] Ensure offline fallbacks and error handling.
- [x] Implement Image Zoom for Instructors.
- [x] Replaced Wikipedia external images with local assets.
- [x] Environment isolation (isolated API credentials to `.env` and `.env.example`).
- [x] Fixed absolute path dependencies in scripts to use script-relative referencing.
- [x] Initialized Git repository and created secure first commit.

*This document serves as the absolute single source of truth for the codebase as of this version. No architecture changes should be made without consulting this logic first.*
