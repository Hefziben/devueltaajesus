# Casa — 5 Minutos

Progressive Web App (PWA) minimalista, ultrarrápida y *offline-first* diseñada para acompañar durante los **365 días del año** a alguien que regresa a Jesús mediante una rutina diaria estricta de **5 minutos**.

## Filosofía de producto
- **Epicentro único:** Entras directo a la sesión de hoy. Sin registro, sin login, sin menús laterales.
- **Cero gamification:** Sin rachas, puntos, medallas ni confeti. Solo un checkbox limpio (`Acción de hoy completada`) y notas breves opcionales guardadas localmente.
- **Menos es más:** Tipografía editorial (`Newsreader` + `Inter`), modo oscuro cálido por defecto y opción de modo claro suave.

## Estructura de la sesión (5 minutos)
1. **Minuto 1 — Pausa y Oración (1 min):** Oración breve, honesta y directa.
2. **Minutos 2 y 3 — Lectura Bíblica Enfocada (2 min):** Pasaje corto del recorrido anual (Evangelios, Salmos, Proverbios, Santiago y Cartas) + una sola idea central.
3. **Minuto 4 — Reflexión Pastoral y Teológica (1 min):** Síntesis de 120–160 palabras combinando gracia pastoral, gozo centrado en Dios y fe práctica con justicia social.
4. **Minuto 5 — Plan de Acción y Justicia Social (1 min):** Una acción concreta para hoy, checkbox limpio, nota personal opcional y búsqueda inteligente en YouTube para profundizar.

## Desarrollo local

```bash
npm install
npm run dev
```

La app funciona **de inmediato sin API key** gracias a los primeros 7 días precargados localmente (`src/data/fallbackDevotionals.ts`) y al cacheado *offline-first* con `vite-plugin-pwa`.

## Configuración de IA (Cerebras Cloud — `llama-3.3-70b`)
Copia `.env.example` a `.env.local` y configura tu clave de [cloud.cerebras.ai](https://cloud.cerebras.ai):

- **Recomendado (Vercel Edge Function `/api/daily-devotional`):**
  Define `CEREBRAS_API_KEY` en las variables de entorno de tu proyecto en Vercel.
- **Modo local / cliente directo:**
  Define `VITE_CEREBRAS_API_KEY` en `.env.local` (ignorado por Git).
- *(Opcional)* También se mantiene compatibilidad con `GROQ_API_KEY` y `GEMINI_API_KEY`.

## Build de producción (PWA)

```bash
npm run build
npm run preview
```
