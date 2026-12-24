import { serve } from '@hono/node-server';
import { app } from './server.js';

// Optionale lokale Konfiguration (z. B. CALCOM_USERNAME) aus backend/.env.
try {
    process.loadEnvFile(new URL('.env', import.meta.url));
} catch {
    // Keine .env vorhanden – die Terminbuchung meldet dann „nicht konfiguriert“.
}

const PORT = process.env.PORT || 3000;

serve({
    fetch: app.fetch,
    port: PORT
}, (info) => {
    console.log(`Server running on http://localhost:${info.port}`);
});
