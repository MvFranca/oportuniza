import { expect, test } from "@playwright/test";

import { signIn } from "./session";

test("visitante é levado ao login antes de ver vagas", async ({ page }) => {
  await page.goto("/vagas");
  await expect(page).toHaveURL(/\/entrar\?destino=(%2F|\/)vagas$/);
  await expect(page.getByRole("heading", { name: "Entrar" })).toBeVisible();
});

test("empresa pode abrir a busca de vagas", async ({ page }) => {
  await signIn(page.context(), "empresa");
  await page.goto("/vagas");
  await expect(page).toHaveURL(/\/vagas/);
  await expect(
    page.getByRole("heading", { name: "Buscar vagas" }),
  ).toBeVisible();
});

test("empresa não abre candidaturas", async ({ page }) => {
  await signIn(page.context(), "empresa");
  await page.goto("/candidaturas");
  await expect(page).toHaveURL(/\/acesso-negado/);
  await expect(page.getByText(/entrou como empresa/i)).toBeVisible();
});

test("candidato não abre a área da empresa", async ({ page }) => {
  await signIn(page.context(), "candidato");
  await page.goto("/empresa");
  await expect(page).toHaveURL(/\/acesso-negado/);
  await expect(page.getByText(/conta de empresa/i)).toBeVisible();
});
