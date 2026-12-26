import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

const widths = [320, 375, 768, 1440];
const heights = { 320: 640, 375: 812, 768: 1024, 1440: 900 };
const images = ['contas', 'contas-carregando', 'contas-copiado', 'login', 'contas-busca', 'conta-nova', 'admin-editar-usuario'];
let problems;

async function loadImages(page) {
    for (const image of await page.locator('img').all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBeGreaterThan(0);
    }
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
}

test.beforeEach(async ({ page, browserName, context }) => {
    problems = [];
    if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    page.on('console', (message) => ['error', 'warning'].includes(message.type()) && problems.push(message.text()));
    page.on('pageerror', (error) => problems.push(error.message));
    page.on('requestfailed', (request) => problems.push(`falhou: ${request.url()}`));
    page.on('request', (request) => new URL(request.url()).hostname !== 'localhost' && problems.push(`fora do domínio: ${request.url()}`));
});

test.afterEach(() => expect(problems).toEqual([]));

for (const width of widths) {
    test(`${width}px: imagens, links e largura`, async ({ page, browserName }) => {
        await page.setViewportSize({ width, height: heights[width] });
        await page.goto('');
        await page.waitForTimeout(1500);
        await page.screenshot({ path: `shots/page/${browserName}-${width}-abertura.png` });
        await loadImages(page);
        expect(await page.locator('img').count()).toBe(images.length);

        const hrefs = await page.locator('a, link').evaluateAll((elements) => elements.map((element) => element.getAttribute('href')));
        for (const href of hrefs.filter((href) => !href.startsWith('https://'))) {
            if (href.startsWith('#')) await expect(page.locator(href)).toHaveCount(1);
            else expect((await page.request.get(href)).status(), href).toBe(200);
        }

        await page.emulateMedia({ reducedMotion: 'reduce' });
        const sizes = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
        expect(sizes[0]).toBeLessThanOrEqual(sizes[1]);
        await page.screenshot({ path: `shots/page/${browserName}-${width}.png`, fullPage: true });
        await page.locator('.check figure').screenshot({ path: `shots/page/${browserName}-${width}-app.png` });
        await expect(page.locator('#rodar pre')).toHaveText(['git clone https://github.com/edsuuu/AccontsValorant.git', 'cd AccontsValorant', 'npm install', 'cp .env.example .env', 'npm run dev']);
        await page.locator('#rodar').screenshot({ path: `shots/page/${browserName}-${width}-rodar.png` });
    });
}

test('a abertura vai de Carregando para a lista', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route('**/media/contas.png', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        await route.continue();
    });
    await page.goto('', { waitUntil: 'domcontentloaded' });
    const loading = page.locator('.shot-loading');
    await expect(loading).toHaveCSS('opacity', '1');
    await page.waitForTimeout(900);
    await page.screenshot({ path: `shots/page/${browserName}-carregando.png` });
    await expect(loading).toBeHidden();
});

test('copiar muda o botão, a bandeja e a conferência', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('');
    const button = page.locator('[data-copy="neblina.ficticia"]');
    await expect(page.locator('#tray')).not.toBeInViewport();
    await expect(page.locator('#tray')).toHaveCSS('opacity', '0');
    await expect(page.locator('#tray-close')).toBeHidden();
    await page.locator('.accounts').evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await button.click();
    await expect(page.locator('#tray')).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#tray')).toContainText('Área de transferência: login de Neblina');
    await expect(button).toContainText('copiado');
    await page.waitForTimeout(150);
    await page.screenshot({ path: `shots/page/${browserName}-copiando.png` });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `shots/page/${browserName}-copiado.png` });
    await expect(button).toContainText('copiar login', { timeout: 3000 });
    if (browserName === 'chromium') expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('neblina.ficticia');

    const paste = page.getByLabel('Cole aqui para conferir');
    await paste.fill('outra coisa');
    await expect(page.locator('#paste-result')).toHaveText('Não é o último valor copiado nesta página.');
    await paste.fill('neblina.ficticia');
    await expect(page.locator('#paste-result')).toHaveText('É o mesmo valor que saiu do botão.');
    await page.waitForTimeout(600);
    await page.screenshot({ path: `shots/page/${browserName}-colado.png` });
    const [result, tray] = await Promise.all([page.locator('#paste-result').boundingBox(), page.locator('#tray').boundingBox()]);
    expect(result.y + result.height).toBeLessThanOrEqual(tray.y);

    await page.locator('#tray-close').click();
    await expect(page.locator('[data-copy]:focus')).toHaveCount(1);
    await expect(page.locator('#tray')).not.toBeInViewport();
});

for (const width of [320, 375]) test(`${width}px: copiar cabe na tela`, async ({ page, browserName }) => {
    await page.setViewportSize({ width, height: 700 });
    await page.goto('');
    const button = page.locator('[data-copy="senha-de-exemplo-2"]');
    await button.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await button.click();
    await expect(page.locator('#tray')).toHaveClass(/is-full/);
    await expect(page.locator('#tray')).toContainText('senha de Tucano77');
    await page.waitForTimeout(400);
    await page.screenshot({ path: `shots/page/${browserName}-${width}-copiado.png` });
    expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
    expect(await page.locator('#tray p').evaluate((element) => element.scrollHeight <= element.parentElement.clientHeight)).toBe(true);
});

test('cópia recusada pelo navegador é avisada', async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('recusado')) } }));
    await page.goto('');
    await page.locator('[data-copy="npm install"]').click();
    await expect(page.locator('#tray')).toContainText('o navegador não deixou copiar');
    await expect(page.locator('[data-copy="npm install"]')).toContainText('copiar');
});

test('Tab passa por todos os controles, na ordem, com contorno e fora da bandeja', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('');
    const total = await page.evaluate(() => {
        document.documentElement.classList.add('tray-open');
        window.controls = [...document.querySelectorAll('a[href], button, input')];
        return window.controls.length;
    });
    const visited = [];
    for (let step = 0; step < total + 6 && visited.length < total; step++) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(30);
        const state = await page.evaluate(() => {
            const element = document.activeElement;
            const style = getComputedStyle(element);
            return { index: window.controls.indexOf(element), outline: style.outlineStyle, width: parseFloat(style.outlineWidth) };
        });
        if (state.index < 0) continue;
        expect(state.outline).toBe('solid');
        expect(state.width).toBeGreaterThanOrEqual(3);
        visited.push(state.index);
    }
    expect(visited).toEqual([...Array(total).keys()]);

    await page.locator('[data-copy="pipoca.ficticia"]').focus();
    await page.waitForTimeout(800);
    await page.screenshot({ path: `shots/page/${browserName}-foco.png` });
    const [control, tray] = await Promise.all([page.locator('[data-copy="pipoca.ficticia"]').boundingBox(), page.locator('#tray').boundingBox()]);
    expect(control.y + control.height).toBeLessThanOrEqual(tray.y);
});

test('no desktop, cada passo troca a tela presa', async ({ page, browserName }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('');
    await loadImages(page);
    const steps = await page.locator('.step').all();
    for (const [index, step] of steps.entries()) {
        await step.locator('.step-text').evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
        await expect(step).toHaveClass(/is-on/);
        await expect(step.locator('img')).toHaveCSS('opacity', '1');
        await expect(step.locator('img')).toBeInViewport({ ratio: 0.6 });
        await page.screenshot({ path: `shots/page/${browserName}-passo-${index + 1}.png` });
    }
});

test('com menos movimento, nada anima', async ({ page, browserName }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('');
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await page.locator('[data-copy="neblina.ficticia"]').click();
    await expect(page.locator('#tray')).toContainText('login de Neblina');
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    await loadImages(page);
    await page.screenshot({ path: `shots/page/${browserName}-sem-movimento.png`, fullPage: true });
});

test.describe('sem JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('todo o conteúdo continua visível', async ({ page, browserName }) => {
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto('');
        await expect(page.locator('h1')).toBeVisible();
        for (const nickname of ['Neblina', 'Tucano77', 'Jabuti', 'Pipoca']) await expect(page.getByRole('heading', { name: nickname })).toBeVisible();
        for (const image of images) {
            await page.locator(`img[src="media/${image}.png"]`).scrollIntoViewIfNeeded();
            await expect(page.locator(`img[src="media/${image}.png"]`)).toBeVisible();
        }
        for (const command of await page.locator('pre').all()) await expect(command).toBeVisible();
        for (const text of ['não está no ar', 'API própria', 'Sem vínculo com a Riot Games']) await expect(page.getByText(text).first()).toBeVisible();
        for (const button of await page.locator('button').all()) await expect(button).toBeHidden();
        await page.screenshot({ path: `shots/page/${browserName}-sem-js.png`, fullPage: true });
    });
});

test('arquivos da página não trazem arte de terceiros nem dado pessoal', () => {
    const fonts = readdirSync('page/fonts');
    expect(fonts.filter((name) => name.endsWith('.woff2'))).toHaveLength(2);
    expect(fonts.filter((name) => name.startsWith('OFL-'))).toHaveLength(2);
    for (const image of images) expect(existsSync(`page/media/${image}.png`)).toBe(true);
    for (const file of ['index.html', 'page.css', 'page.js', 'icon.svg', ...fonts.filter((name) => name.endsWith('.txt')).map((name) => `fonts/${name}`)]) {
        expect(readFileSync(`page/${file}`, 'utf8'), file).not.toMatch(/ValorantFont|rgpub|\/Users\/|[\w.]+@[\w-]+\.\w/);
    }
});
