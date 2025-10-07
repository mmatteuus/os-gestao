import { test, expect } from '@playwright/test';
import { injectAxe, checkA11y } from 'axe-playwright';

const routes = [
  '/servicos/iptu/consulta',
  '/servicos/certidao-negativa',
  '/servicos/alvara',
  '/transparencia',
  '/servidor/contra-cheque',
];

test.describe('Acessibilidade', () => {
  for (const route of routes) {
    test(`Página ${route} sem violações críticas`, async ({ page }) => {
      await page.goto(route);
      await injectAxe(page);
      await checkA11y(page, undefined, {
        detailedReport: true,
        detailedReportOptions: { html: true },
      });

      // Verificação básica de foco visível no corpo
      await page.keyboard.press('Tab');
      const focusOutline = await page.evaluate(() => {
        const active = document.activeElement as HTMLElement | null;
        return active ? window.getComputedStyle(active).outlineStyle : null;
      });
      expect(focusOutline && focusOutline !== 'none').toBeTruthy();
    });
  }
});
