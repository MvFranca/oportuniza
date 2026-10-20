import { expect, test } from "@playwright/test";

import { signIn } from "./session";

test("visitante é levado ao login antes de ver vagas", async ({ page }) => {
  await page.goto("/vagas");
  await expect(page).toHaveURL(/\/entrar\?destino=(%2F|\/)vagas$/);
  await expect(page.getByRole("heading", { name: "Entrar" })).toBeVisible();
});

test("empresa não abre a busca de vagas", async ({ page }) => {
  await signIn(page.context(), "empresa");
  await page.goto("/vagas");
  await expect(page).toHaveURL(/\/acesso-negado/);
  await expect(
    page.getByRole("heading", { name: "Esta área é de outra conta" }),
  ).toBeVisible();
  await expect(page.getByText(/entrou como empresa/i)).toBeVisible();
});

test("candidato não abre a área da empresa", async ({ page }) => {
  await signIn(page.context(), "candidato");
  await page.goto("/empresa");
  await expect(page).toHaveURL(/\/acesso-negado/);
  await expect(page.getByText(/conta de empresa/i)).toBeVisible();
});
