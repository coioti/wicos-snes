function officialButton(parent, key, label, symbol) {
  const button = action("", async () => {
    button.disabled = true;
    let ok = false;
    try { ok = await api.openOfficial(key); }
    catch { /* The browser or the IPC bridge may be unavailable. */ }
    finally { button.disabled = false; }
    if (!ok && button.isConnected) {
      let error = parent.querySelector(".website-error");
      if (!error) error = node("p", "", parent, "website-error");
      error.setAttribute("role", "alert");
      error.textContent = "Não foi possível abrir o navegador. Acesse https://wicos.online/";
    }
  }, parent);
  button.className = "web-link";
  button.dataset.page = key;
  button.title = label + " • Abrir no navegador padrão";
  node("i", "", button).dataset.lucide = symbol;
  node("span", label, button);
  node("i", "", button).dataset.lucide = "arrow-up-right";
  return button;
}
function showOfficial(fromSettings = false) {
  panel("Site oficial");
  const box = node("div", "", content, "website");
  const banner = node("div", "", box, "web-banner");
  const logo = node("img", "", banner);
  logo.src = "assets/wicos.png";
  logo.alt = "";
  const identity = node("div", "", banner);
  node("strong", "wicos.online", identity);
  node("small", "WICOS SNES 0.4.9  •  Windows x64", identity);
  const grid = node("div", "", box, "web-grid");
  const home = officialButton(grid, "home", "Página inicial", "globe");
  officialButton(grid, "trailer", "Assistir ao trailer", "play");
  officialButton(grid, "download", "Downloads", "download");
  officialButton(grid, "news", "Novidades", "newspaper");
  officialButton(grid, "help", "Central de ajuda", "circle-help");
  officialButton(grid, "status", "Status dos serviços", "activity");
  officialButton(grid, "support", "Apoiar pelo site", "heart");
  officialButton(grid, "english", "English website", "languages");
  node("small", "Os links abrem no navegador padrão.", box);
  if (fromSettings) action("← Voltar às configurações", () => {
    settings();
    by("website-settings").focus();
  }, box);
  icons();
  modal.scrollTop = 0;
  home.focus();
}
