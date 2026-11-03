export function SiteFooter() {
  return (
    <footer
      className="mt-auto border-t border-border bg-card"
      aria-label="Rodapé"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8">
        <p className="font-bold">OPORTUNIZA</p>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Plataforma de vagas voltada à inclusão de pessoas com deficiência.
          Protótipo acadêmico — Instituto Federal de Alagoas, Campus Arapiraca,
          2026. Dados exibidos são fictícios.
        </p>
      </div>
    </footer>
  );
}
