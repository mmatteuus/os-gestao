import { test, expect } from '@playwright/test';

test.describe('Fluxos IPTU', () => {
  test('Consulta por CPF/CNPJ e simulação de parcelamento', async ({ page }) => {
    await page.goto('/servicos/iptu/consulta');

    // Acessibilidade: foco inicial na página
    await expect(page.locator('h1')).toHaveText(/IPTU/i);

    await page.fill('input[name="documento"]', '12345678909');
    await page.click('button[type="submit"]');

    await expect(page.locator('[data-testid="resultado-imoveis"]')).toBeVisible();
    await page.click('[data-testid="resultado-imoveis"] button:first-of-type');

    await page.waitForURL(/\/servicos\/iptu\/parcelamento/);
    await expect(page.locator('form[data-testid="parcelamento-form"]')).toBeVisible();

    await page.fill('input[name="valorEntrada"]', '0');
    await page.click('button[type="submit"]');

    await expect(page.locator('[data-testid="parcelamento-tabela"]')).toBeVisible();
    await expect(page.locator('[data-testid="parcelamento-tabela"] tbody tr').first()).toBeVisible();
  });
});
