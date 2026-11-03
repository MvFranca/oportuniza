import { expect, test } from "@playwright/test";

import { signIn } from "./session";

test.describe("OPORTUNIZA MVP", () => {
  test("home exibe a proposta", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", {
        name: /Vagas que informam, desde o anúncio/i,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Como a plataforma funciona" }),
    ).toBeVisible();
  });

  test("busca filtra vagas por critério de acessibilidade", async ({
    page,
  }) => {
    await signIn(page.context(), "candidato");
    await page.goto("/vagas");
    await expect(page.getByText(/\d+ vagas? encontradas?/i)).toBeVisible();
    await page
      .getByRole("checkbox", { name: /Trabalho remoto/i })
      .first()
      .check();
    await expect(page.getByText(/vagas encontradas/i)).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: "Analista de Suporte Remoto",
        exact: true,
      }),
    ).toBeVisible({ timeout: 10000 });
    await expect(
      page.getByRole("heading", { name: "Auxiliar de Estoque", exact: true }),
    ).toHaveCount(0);
  });

  test("busca informa acessibilidade física antes da candidatura", async ({
    page,
  }) => {
    await signIn(page.context(), "candidato");
    await page.goto("/vagas");
    await expect(
      page
        .getByText("Trabalho remoto — sem deslocamento até um local físico")
        .first(),
    ).toBeVisible();
    await expect(
      page.getByText("Local com acessibilidade física informada").first(),
    ).toBeVisible();
  });

  test("anúncio mostra acessibilidade do local e adaptações da empresa", async ({
    page,
  }) => {
    await signIn(page.context(), "candidato");
    await page.goto("/vagas/suporte-remoto");
    await expect(
      page.getByRole("heading", { name: "Acessibilidade do local" }),
    ).toBeVisible();
    await expect(
      page.getByText("Trabalho remoto — sem deslocamento até um local físico"),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: "Adaptações que a empresa já oferece",
      }),
    ).toBeVisible();
    await expect(page.getByText("Intérprete de Libras").first()).toBeVisible();
  });

  test("formulário de candidatura anuncia erros e foca o resumo", async ({
    page,
  }) => {
    await signIn(page.context(), "candidato");
    await page.goto("/vagas/suporte-remoto");
    await page.getByRole("button", { name: "Enviar candidatura" }).click();
    const resumo = page.locator("#form-error-summary");
    await expect(page.getByText("Há 1 erro no formulário")).toBeVisible();
    await expect(resumo).toBeVisible();
    await expect
      .poll(async () => resumo.evaluate((node) => document.activeElement === node))
      .toBe(true);
  });

  test("candidato envia candidatura e vê o status", async ({ page }) => {
    await signIn(page.context(), "candidato");
    await page.goto("/vagas/suporte-remoto");
    await page.getByLabel(/Nome completo/i).fill("Camila Duarte");
    await page.getByLabel(/^E-mail/i).fill("camila.duarte@email.com");
    await page.getByLabel(/Telefone ou WhatsApp/i).fill("(82) 98888-1010");
    await page
      .getByLabel(/Autorizo o compartilhamento dos meus dados/i)
      .check();
    await page.getByRole("button", { name: "Enviar candidatura" }).click();
    await expect(page.getByText("Candidatura enviada")).toBeVisible();

    await page.goto("/candidaturas");
    await expect(
      page.getByRole("link", { name: "Analista de Suporte Remoto" }),
    ).toBeVisible();
    await expect(page.getByText("Recebida")).toBeVisible();
  });

  test("empresa publica uma vaga com critérios de acessibilidade", async ({
    page,
  }) => {
    await signIn(page.context(), "empresa");
    await page.goto("/empresa");
    await expect(
      page.getByRole("heading", {
        name: "Adaptações já oferecidas pela empresa",
      }),
    ).toBeVisible({ timeout: 10000 });
    await page.getByLabel(/^Cargo/i).fill("Pessoa Desenvolvedora Acessível");
    await page.getByLabel("Área de atuação").selectOption("tecnologia");
    await page.getByLabel(/^Local/i).fill("Arapiraca, AL");
    await page.getByLabel(/Faixa salarial/i).fill("R$ 4.000 a R$ 5.000");
    await page
      .getByLabel(/Resumo da vaga/i)
      .fill("Desenvolvimento de interfaces acessíveis com Next.js.");
    await page
      .getByLabel(/^Atividades/i)
      .fill("Implementar componentes acessíveis\nRevisar critérios WCAG");
    await page
      .getByLabel(/^Requisitos/i)
      .fill("Experiência com React\nNoções de acessibilidade");
    await page.getByRole("checkbox", { name: /Trabalho remoto/i }).check();
    await page
      .getByRole("checkbox", {
        name: /Sistemas compatíveis com leitor de tela/i,
      })
      .check();
    await page.getByRole("button", { name: "Publicar vaga" }).click();
    await expect(page.getByText("Vaga publicada")).toBeVisible({
      timeout: 10000,
    });
    await expect(
      page.getByRole("cell", { name: "Pessoa Desenvolvedora Acessível" }),
    ).toBeVisible({ timeout: 10000 });
  });
});
