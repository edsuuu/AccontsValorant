import { expect, test } from '@playwright/test';

const API = 'https://deploy-fronts.ddns.net/api';
const USER_ID = '65f000000000000000000001';
const nicknames = ['Neblina', 'Tucano77', 'Jabuti', 'Pipoca', 'Faisca', 'Graxa'];
const accounts = nicknames.map((nickname, index) => ({
    _id: `65f0000000000000000001${index + 10}`,
    dono_conta: nickname,
    login_conta: `${nickname.toLowerCase()}.ficticia`,
    senha_conta: `senha-de-exemplo-${index + 1}`,
}));
const admin = { nome: 'Ana Teste', login: 'ana.teste', id: USER_ID, permission: 'admin', email: 'ana@exemplo.test' };

const responses = {
    'POST /login': { token: 'token-ficticio', user: admin },
    'GET /contas': accounts,
    [`GET /admin/user/${USER_ID}`]: { ...admin, nome: 'Bia Exemplo', login: 'bia.exemplo', permission: 'user', email: 'bia@exemplo.test' },
};

test.use({ viewport: { width: 1120, height: 700 }, deviceScaleFactor: 2, permissions: ['clipboard-read', 'clipboard-write'] });

test('fotografa o app compilado com a API simulada', async ({ page }) => {
    let accountsDelay = 0;
    const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
    const shot = (name) => page.screenshot({ path: `shots/app/${name}.png` });

    await page.route(`${API}/**`, async (route) => {
        const request = route.request();
        if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });

        const key = `${request.method()} ${request.url().replace(API, '')}`;
        if (key === 'GET /contas') await new Promise((resolve) => setTimeout(resolve, accountsDelay));
        if (!responses[key]) return route.fulfill({ status: 404, headers, json: {} });
        return route.fulfill({ headers, json: responses[key] });
    });
    await page.route(/\.ttf|cmsassets\.rgpub\.io/, (route) => route.abort());

    await page.goto('/login');
    await page.getByPlaceholder('Digite seu Login').fill('ana.teste');
    await page.getByPlaceholder('Digite a sua Senha').fill('senha-ficticia');
    await shot('login');

    accountsDelay = 1500;
    await page.getByRole('button', { name: 'Entrar' }).click();
    await expect(page.getByText('Neblina')).toBeVisible();
    await page.goto('/contas');
    await expect(page.getByText('Carregando...')).toBeVisible();
    await shot('contas-carregando');
    await expect(page.locator('.nickName')).toHaveCount(accounts.length);
    await expect(page.getByText('Carregando...')).toBeHidden();
    await shot('contas');

    await page.getByRole('button').first().click();
    await expect(page.getByText('Login foi Copiado para a área de transferência')).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('neblina.ficticia');
    await page.waitForTimeout(900);
    await shot('contas-copiado');

    await page.goto('/contas');
    await page.getByPlaceholder('Pesquisar por nickname').fill('tu');
    await expect(page.locator('.nickName')).toHaveText(['Tucano77']);
    await shot('contas-busca');

    await page.goto('/cadastrar-conta');
    await page.getByPlaceholder('Dono da conta').fill('Sabiá');
    await page.getByPlaceholder('Login da conta').fill('sabia.ficticia');
    await page.getByPlaceholder('Senha da conta').fill('senha-de-exemplo-7');
    await shot('conta-nova');

    await page.goto(`/admin/user/edit/${USER_ID}`);
    await expect(page.getByLabel('Nome')).toHaveValue('Bia Exemplo');
    await shot('admin-editar-usuario');
});
