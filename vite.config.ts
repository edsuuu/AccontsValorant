import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react-swc';
import removeConsole from 'vite-plugin-remove-console';
// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
    if (command === 'build' && !loadEnv(mode, process.cwd()).VITE_API_URL) {
        throw new Error('Defina VITE_API_URL com o endereço da API antes do build. Veja o .env.example.');
    }

    return { plugins: [react(), removeConsole()] };
});
