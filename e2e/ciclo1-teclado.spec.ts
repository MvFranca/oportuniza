import { expect, test, type Locator } from "@playwright/test";

test("início é percorrido por teclado com foco visível", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skipLink = page.getByRole("link", {
    name: "Pular para o conteúdo principal",
  });
  await expect(skipLink).toBeFocused();

  const outlineWidth = await skipLink.evaluate(
    (element) => getComputedStyle(element).outlineWidth,
  );
  expect(outlineWidth).not.toBe("0px");

  const buscarVagas = page.getByRole("link", { name: "Buscar vagas" });
  for (let step = 0; step < 15; step += 1) {
    if (
      await buscarVagas.evaluate(
        (element) => element === document.activeElement,
      )
    ) {
      break;
    }
    await page.keyboard.press("Tab");
  }

  await expect(buscarVagas).toBeFocused();
  await expectFocusOnHero(buscarVagas);

  await page.keyboard.press("Tab");
  const publicar = page.getByRole("link", {
    name: "Sou empresa e quero publicar",
  });
  await expect(publicar).toBeFocused();
  await expectFocusOnHero(publicar);

  await buscarVagas.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/entrar\?destino=(%2F|\/)vagas$/);
});

async function expectFocusOnHero(locator: Locator) {
  await expect
    .poll(() =>
      locator.evaluate((element) => getComputedStyle(element).outlineOffset),
    )
    .toBe("3px");

  const outline = await locator.evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      style: style.outlineStyle,
      color: style.outlineColor,
    };
  });

  expect(outline.style).toBe("solid");
  const lightness = outline.color.match(/lab\(([\d.]+)/);
  expect(Number(lightness?.[1])).toBeGreaterThan(90);
}

test("cadastro de candidato avança por tab e anuncia erro", async ({
  page,
}) => {
  await page.goto("/cadastro/candidato");
  const nome = page.getByRole("textbox", { name: "Nome completo" });
  await nome.focus();
  await expect(nome).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(page.getByRole("textbox", { name: "E-mail" })).toBeFocused();

  await nome.focus();
  await nome.fill("");
  await page.getByRole("button", { name: "Criar conta" }).focus();
  await page.keyboard.press("Enter");

  const resumo = page
    .getByRole("alert")
    .filter({ hasText: /erros? no formulário/i });
  await expect(resumo).toBeVisible();
  await expect(nome).toBeFocused();
  await expect(nome).toHaveAttribute("aria-invalid", "true");
});
