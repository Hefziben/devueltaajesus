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

## Configuración de IA (Groq — `openai/gpt-oss-120b`)
Copia `.env.example` a `.env.local` y configura tu clave de [console.groq.com](https://console.groq.com):

- **Recomendado (Vercel Edge Function `/api/daily-devotional`):**
  Define `GROQ_API_KEY` en las variables de entorno de tu proyecto en Vercel.
- **Modo local / cliente directo:**
  Define `VITE_GROQ_API_KEY` en `.env.local` (ignorado por Git).
- *(Opcional)* También se mantiene compatibilidad con `CEREBRAS_API_KEY` y `GEMINI_API_KEY`.

## Voz neuronal natural de Panamá (`/api/tts`)
La app incluye un reproductor **Escuchar** con voces neuronales oficiales de español de Panamá (**Roberto** `es-PA-RobertoNeural` y **Margarita** `es-PA-MargaritaNeural`):

- Configura `AZURE_SPEECH_KEY` y `AZURE_SPEECH_REGION` (ej. `eastus`) en Vercel *(Azure Speech tiene capa gratuita de 500,000 caracteres/mes)*.
- También soporta `ELEVENLABS_API_KEY` como alternativa.
- Si no hay clave configurada o estás offline, usa automáticamente la mejor voz natural en español (`es-PA` / Latinoamérica) disponible en tu dispositivo.

## Build de producción (PWA)

```bash
npm run build
npm run preview
```
