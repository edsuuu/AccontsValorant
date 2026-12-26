import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: 'tests',
    outputDir: 'test-results',
    forbidOnly: true,
    workers: 2,
    reporter: 'list',
    projects: [
        { name: 'app', testMatch: 'app.spec.js', use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4173' } },
        ...['chromium', 'firefox', 'webkit'].map((browserName) => ({
            name: browserName,
            testMatch: 'page.spec.js',
            use: { browserName, baseURL: 'http://localhost:4174/AccontsValorant/' },
        })),
    ],
});
