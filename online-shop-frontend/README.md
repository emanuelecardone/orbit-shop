# Orbit Shop

Frontend e-commerce per prodotti elettronici, realizzato con Angular 22 standalone, Signals e Tailwind CSS 4.

## Avvio

```bash
npm install
npm start
```

Apri `http://localhost:4200`. Il backend Spring Boot deve essere disponibile all'URL configurato in `src/environments/environment.ts` (`apiUrl`) e consentire le richieste CORS dal frontend. Le API usate sono `GET /api/products`, `GET /api/products/:id`, `POST /api/products/checkout`, `POST /api/auth/login` e `POST /api/auth/register`.

## Funzionalità

- Catalogo con ricerca API, filtro per categoria e pagine prodotto accessibili senza login.
- Interfaccia localizzata con ngx-translate: inglese predefinito e italiano se il browser usa un locale `it`; i selettori lingua e tema (dark predefinito / light) sono disponibili in basso a sinistra e salvati in `localStorage`. Le traduzioni sono in `public/i18n`.
- Immagini SVG locali di fallback per Audio, Periferiche, Wearable e Accessori quando `imageUrl` è vuoto o non raggiungibile.
- Login/registrazione tramite API; il login è richiesto solo per aggiungere articoli al carrello. Account demo: `demo@shop.it` / `123456`.
- Vendita di nuovi articoli tramite la pagina protetta `/sell`, con anteprima e immagini fallback per categoria.
- Carrello reattivo persistito in `localStorage`, toast e riepilogo.
- Checkout Stripe **simulato localmente**: `4242 4242 4242 4242` simula il successo; `4000 0000 0000 0002` simula il rifiuto. Scadenza futura e CVC `123`. Non vengono processati pagamenti reali.
- Assistente collegato a `POST /api/ai/chat`, con fallback locale automatico se il backend non è raggiungibile.

## Verifica

```bash
npm run build
npm test
```

Tailwind CSS 4 è configurato tramite `@tailwindcss/postcss` e `@import 'tailwindcss'` in `src/styles.css`.
