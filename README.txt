# 🚀 Orbit Shop — Full-Stack E-Commerce & AI Assistant

Applicazione e-commerce full-stack a tema spaziale sviluppata con **Angular**, **Spring Boot**, **PostgreSQL** e un **Assistente AI contestuale** integrato.

## ✨ Funzionalità principali
- **Esplorazione libera & Ricerca:** catalogo prodotti elettronici filtrabile per categoria e nome, con scheda dettaglio dedicata (`/products/:id`).
- **Autenticazione & Protezione azioni:** navigazione libera per tutti gli utenti; login obbligatorio per aggiungere articoli al carrello o pubblicare nuovi annunci (**+ Vendi prodotto**).
- **Carrello reattivo & Aggiornamento stock reale:** gestione quantità tramite Angular Signals e aggiornamento automatico delle disponibilità su PostgreSQL al completamento dell'ordine.
- **Checkout Stripe (Test Mode):** simulazione pagamento con carte di test (`4242 4242 4242 4242` per successo, `4000 0000 0000 0002` per rifiuto) e notifiche Toast olografiche.
- **Orbit Assistant (AI Proxy):** assistente chat integrato che legge in tempo reale il catalogo dal database PostgreSQL e risponde tramite API LLM (con fallback locale automatico).

---

## 🛠️ Stack Tecnologico
- **Front-End:** Angular (Standalone Components, Signals, Router, HttpClient), Tailwind CSS
- **Back-End:** Java 23, Spring Boot, Spring Data JPA, RestClient
- **Database:** PostgreSQL 16 (Docker / Neon)
- **AI Integration:** Groq API (`openai/gpt-oss-120b`) con Context Injection dal DB + fallback deterministico locale

---

## ⚙️ Avvio in Locale

### 1. Database PostgreSQL (Docker)
Nella cartella `online-shop-backend`, avvia il database isolato:
```bash
docker compose up -d
```

### 2. Back-End (Spring Boot)
Configura opzionalmente la chiave AI come variabile d'ambiente (`GROQ_API_KEY=la_tua_chiave`) e avvia il server:
```bash
cd online-shop-backend
./mvnw spring-boot:run
```
Il server sarà attivo su `http://localhost:8080` e popolerà automaticamente il database con i prodotti iniziali e l'account demo.

### 3. Front-End (Angular)
```bash
cd online-shop-frontend
npm install
npm start
```
Apri il browser su `http://localhost:4200`.

---

## 🔑 Credenziali & Carte di Test
- **Account Demo:** `demo@shop.it` / `123456`
- **Carta Stripe Test (Successo):** `4242 4242 4242 4242` | Scadenza: `12/28` | CVC: `123`
- **Carta Stripe Test (Rifiutata):** `4000 0000 0000 0002`
