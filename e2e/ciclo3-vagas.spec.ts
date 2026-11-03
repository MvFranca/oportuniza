import { expect, test } from "@playwright/test";

import { signIn } from "./session";

test("busca filtra por área de atuação e pagina resultados", async ({
  page,
}) => {
  await signIn(page.context(), "candidato");
  await page.goto("/vagas");
  await expect(page.getByText(/vagas encontradas/i)).toBeVisible();

  await page.getByLabel("Área de atuação").selectOption("tecnologia");
  await expect(page.getByText(/vagas encontradas/i)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Analista de Suporte Remoto", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Estágio em Análise de Dados", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Atendente de Loja", exact: true }),
  ).toHaveCount(0);

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("search")).toBeVisible();
  await expect(page.getByLabel("Área de atuação")).toBeVisible();
});

test("empresa edita uma vaga publicada", async ({ page }) => {
  await signIn(page.context(), "empresa");
  await page.goto("/empresa");
  await expect(
    page.getByRole("heading", { name: "Vagas publicadas" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Editar" }).first().click();
  await expect(page.getByRole("heading", { name: "Editar vaga" })).toBeVisible();
  const cargo = page.getByLabel(/^Cargo/i);
  const original = await cargo.inputValue();
  await cargo.fill(`${original} editada`);
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByText("Vaga atualizada")).toBeVisible();
  await cargo.fill(original);
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await expect(page.getByText("Vaga atualizada")).toBeVisible();
});
