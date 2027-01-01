const $ = (s) => document.querySelector(s),
  by = (id) => document.getElementById(id);
const click = (id, f) => (by(id).onclick = f);
const modal = $("dialog"),
  content = by("content");
const icons = () => lucide.createIcons();
const defaults = [
  "KeyZ",
  "KeyA",
  "ShiftRight",
  "Enter",
  "ArrowUp",
  "ArrowDown",
  "ArrowLeft",
  "ArrowRight",
  "KeyX",
  "KeyS",
  "KeyQ",
  "KeyW",
];
const padDefault = [0, 2, 8, 9, 12, 13, 14, 15, 1, 3, 4, 5];
const buttons = [
  "B",
  "Y",
  "Select",
  "Start",
  "↑",
  "↓",
  "←",
  "→",
  "A",
  "X",
  "L",
  "R",
];
let db = JSON.parse(localStorage.getItem("wicos") || "null") || {
  games: [],
  theme: "",
  volume: 70,
  profile: "Coioti",
  keys: [
    defaults.slice(),
    [
      "KeyG",
      "KeyT",
      "KeyV",
      "KeyB",
      "KeyI",
      "KeyK",
      "KeyJ",
      "KeyL",
      "KeyH",
      "KeyY",
      "KeyU",
      "KeyO",
    ],
  ],
  pads: [padDefault.slice(), padDefault.slice()],
  ach: [],
  res: 0,
};
db.games = db.games.filter((g) => g.id !== "orbit");
delete db.clean;
persist();
const titleOf = (g) => g.info?.title || g.name;
function summary(g) {
  const m = g.info;
  if (!m) return "";
  return [
    m.year,
    m.genre,
    m.region,
    m.players ? (m.players === 1 ? "1 jogador" : m.players + " jogadores") : "",
  ]
    .filter(Boolean)
    .join(" • ");
}
const queue = [],
  busy = new Set();
let workers = 0;
function enqueue(g) {
  if (g.hidden || busy.has(g.id)) return;
  busy.add(g.id);
  queue.push(g);
  pump();
}
async function pump() {
  if (workers >= 3 || !queue.length) return;
  workers++;
  while (queue.length) {
    const g = queue.shift();
    try {
      by("progress").textContent =
        "Buscando dados • " + busy.size + " restante(s)";
      if (!g.info) g.info = await api.info(g.id, g.name);
      g.checked = true;
      g.pending = !!g.info?.art;
      if (g.pending && db.remote === true) {
        if (featured === g) hero(g);
        const visible = by("rom-" + g.id);
        if (visible) paint(visible, g);
        g.pending = !(await api.art(g.id, g.info.art));
      }
    } catch {
      g.pending = true;
    }
    busy.delete(g.id);
    const tile = by("rom-" + g.id);
    if (tile) paint(tile, g);
    if (featured === g) hero(g);
    if (!busy.size || busy.size % 25 === 0) persist();
  }
  workers--;
  if (!busy.size) {
    by("progress").textContent = db.remote && db.games.some((g) => g.pending && !g.hidden)
      ? "Capas pendentes • Tentar de novo"
      : "";
  }
}
function retry() {
  for (const g of db.games) if (!g.checked || g.pending) enqueue(g);
}
function persist() {
  localStorage.setItem("wicos", JSON.stringify(db));
}
let page = 0,
  featured,
  timer,
  selected = 0,
  remap = null;
function msg(t) {
  if (modal.open) {
    let el = by("notice") || node("p", "", content);
    el.id = "notice";
    el.textContent = t;
    return;
  }
  let el = by("toast");
  el.textContent = t;
  el.hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => (el.hidden = true), 2800);
}
function node(tag, text, parent, cls = "") {
  const n = document.createElement(tag);
  n.textContent = text;
  n.className = cls;
  parent.append(n);
  return n;
}
function action(t, f, parent = content) {
  let b = node("button", t, parent);
  b.onclick = f;
  return b;
}
function panel(t) {
  by("heading").textContent = t;
  content.replaceChildren();
  if (!modal.open) modal.showModal();
}
modal.onclose = () => (remap = null);
const menu = [
  ["Biblioteca", "gamepad-2"],
  ["Favoritos", "heart"],
  ["Recentes", "history"],
  ["Jogos salvos", "save"],
  ["Conquistas", "trophy"],
  ["Jogar online", "globe"],
];
menu.forEach(([name, icon], i) => {
  const b = action(
    name,
    () => {
      if (i === 4) return trophies();
      if (i === 5) return network(false);
      page = i;
      by("search").value = "";
      render();
      $("article").scrollTop = 0;
    },
    $("nav"),
  );
  b.insertAdjacentHTML("afterbegin", '<i data-lucide="' + icon + '"></i>');
});
const trophiesList = [
  "Primeira partida",
  "Importou uma ROM",
  "Primeiro favorito",
  "Salvou um estado",
  "Voltou no tempo",
  "Jogou por 10 minutos",
  "Dupla online",
];
function earn(i) {
  if (db.ach.includes(i)) return;
  db.ach.push(i);
  persist();
  msg("🏆 " + trophiesList[i]);
}
function trophies() {
  panel("Conquistas locais · " + db.ach.length + "/" + trophiesList.length);
  trophiesList.forEach((t, i) =>
    node("p", (db.ach.includes(i) ? "🏆  " : "○  ") + t, content),
  );
}
for (let id of ["min", "max", "quit"]) click(id, () => api.win(id));
click("add", () => importSelection(false));
click("folder", () => importSelection(true));
click("cancelScan", () => api.cancelImport());
async function importSelection(folder) {
  if (by("add").disabled) return;
  by("folder").disabled = by("add").disabled = true;
  const scan = by("scan"),
    text = by("scanText");
  by("cancelScan").hidden = false;
  try {
    const result = await api.pick(folder, (stats) => {
      scan.hidden = false;
      text.textContent =
        "Importando • " + stats.scanned + " lidas • " + stats.found + " únicas";
    });
    if (!result) {
      scan.hidden = true;
      return;
    }
    const { files, stats } = result;
    const existing = new Map(db.games.map((g) => [g.id, g])),
      jobs = [],
      added = [];
    let duplicates = stats.duplicates,
      reopened = 0;
    for (const f of files) {
      let old = existing.get(f.id);
      if (old) {
        if (old.hidden) reopened++;
        else duplicates++;
        old.hidden = false;
        if (!old.info) old.name = f.name;
      } else added.push(f);
      if (!old || !old.checked || old.pending) jobs.push(old || f);
    }
    if (files.length) {
      db.games = added.concat(db.games);
      earn(1);
      page = 0;
      by("search").value = "";
      persist();
      render();
      for (const g of jobs) enqueue(g);
    }
    scan.hidden = false;
    text.textContent = [
      stats.cancelled ? "Interrompido" : "Importação concluída",
      "Novos jogos: " + added.length,
      reopened ? "Restaurados: " + reopened : "",
      "Duplicados: " + duplicates,
      stats.empty ? "ZIPs sem ROM: " + stats.empty : "",
      stats.errors ? "Falhas: " + stats.errors : "",
    ]
      .filter(Boolean)
      .join("  •  ");
  } catch (e) {
    scan.hidden = false;
    text.textContent = "Falha na importação. " + e.message;
  } finally {
    by("cancelScan").hidden = true;
    by("folder").disabled = by("add").disabled = false;
  }
}
function favorite(g) {
  g.fav = !g.fav;
  if (g.fav) earn(2);
  persist();
  render();
}
function date(t) {
  return new Date(t).toLocaleString("pt-BR");
}
function showGame(g) {
  panel(titleOf(g));
  if (g === featured) {
    node("p", by("blurb").textContent, content);
    if (previewPage) {
      const id = previewPage.page;
      action("Trecho da Wikipédia • CC BY-SA 4.0 ↗", () => api.article(id));
    }
  }
  const m = g.info;
  if (m) {
    node("p", summary(g), content);
    if (m.developer) node("div", "Desenvolvimento · " + m.developer, content);
    if (m.publisher) node("div", "Publicação · " + m.publisher, content);
    node(
      "small",
      (m.exact ? "Identificado pela ROM" : "Correspondência pelo nome") +
        " • Libretro",
      content,
    );
  } else
    node(
      "small",
      busy.has(g.id)
        ? "Consultando catálogo…"
        : "Sem correspondência no catálogo.",
      content,
    );
  node(
    "p",
    g.name + " • " + Math.floor((g.seconds || 0) / 60) + " min de jogo",
    content,
  );
  if (db.remote && g.pending && !busy.has(g.id))
    action("Tentar baixar capa novamente", () => {
      modal.close();
      enqueue(g);
    });
  if (!m?.exact && !busy.has(g.id))
    action("Corrigir identificação pelo nome", () => {
      panel("Buscar no catálogo");
      const field = node("input", "", content);
      field.value = g.name;
      field.placeholder = "Título do jogo";
      action("Buscar", async () => {
        const info = await api.info(g.id, field.value.trim());
        if (!info) return msg("Título não encontrado. Tente o nome original.");
        panel("Confirmar identificação");
        node("p", info.title, content);
        action("Usar este título", async () => {
          await api.invalidate(g.id);
          g.info = info;
          persist();
          modal.close();
          render();
          enqueue(g);
        });
      });
    });
  if (g.saves?.[0])
    action("Continuar · " + date(g.saves[0]), () => start(g, 0));
  action("Iniciar do começo", () => start(g));
  for (let i = 1; i <= 3; i++)
    if (g.saves?.[i])
      action("Carregar slot " + i + " · " + date(g.saves[i]), () =>
        start(g, i),
      );
  action(g.fav ? "Remover dos favoritos" : "Adicionar aos favoritos", () => {
    favorite(g);
    modal.close();
  });
  action("Escolher capa", () => {
    let input = document.createElement("input");
    input.type = "file";
    input.accept = "image/png,image/jpeg,image/webp";
    input.onchange = async () => {
      try {
        const img = await createImageBitmap(input.files[0]),
          c = document.createElement("canvas");
        const scale = Math.min(1, 740 / Math.max(img.width, img.height));
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        img.close();
        api.cover(g.id, c.toDataURL("image/jpeg", 0.88));
        render();
        modal.close();
      } catch {
        msg("Não foi possível ler a imagem.");
      }
    };
    input.click();
  });

  action("Retirar da biblioteca", () => {
    panel("Retirar da biblioteca?");
    node("p", "O arquivo original e os saves serão preservados.", content);
    action("Confirmar", () => {
      g.hidden = true;
      persist();
      render();
      modal.close();
    });
  });
}
let ticket = 0,
  loadTimer,
  hoverTimer,
  previewPage = null;
const downloads = new Map();
function getFeature(g, kind) {
  const title = g.info.title,
    key = g.id + "#" + title + "#" + kind;
  if (!downloads.has(key)) {
    const task = api
      .feature(g.id, title, kind)
      .catch(() => null)
      .finally(() => downloads.delete(key));
    downloads.set(key, task);
  }
  return downloads.get(key);
}
function fallback(g) {
  const m = g.info;
  if (!m)
    return "Cartucho da sua biblioteca. Abra Detalhes para localizar o título no catálogo ou escolher uma capa.";
  const maker = m.developer || m.publisher;
  return (
    [
      "Jogo" +
        (m.genre ? " de " + m.genre.toLowerCase() : "") +
        " para Super Nintendo",
      maker
        ? (m.developer ? "desenvolvido" : "publicado") + " por " + maker
        : "",
      m.year ? "lançado em " + m.year : "",
    ]
      .filter(Boolean)
      .join(", ") + "."
  );
}
function sourceInfo(info) {
  previewPage = info || null;
  by("source").hidden = !previewPage;
  if (info) by("blurb").textContent = info.text;
}
function hero(g) {
  const token = ++ticket;
  clearTimeout(loadTimer);
  by("eyebrow").textContent = g.saves?.[0]
    ? "CONTINUE JOGANDO"
    : "PRONTO PARA JOGAR";
  const title = titleOf(g).replace(/\s+\([^()]+\)(?:\s+\([^()]+\))*$/, "");
  $("h2").textContent = title;
  $("h2").title = titleOf(g);
  $("h2").style.fontSize =
    (title.length > 38 ? 2.05 : title.length > 25 ? 2.65 : 3.35) + "vw";
  by("subtitle").textContent = summary(g) || "Super Nintendo";
  by("blurb").textContent = fallback(g);
  by("credits").textContent = [
    g.info?.developer,
    g.info?.publisher !== g.info?.developer ? g.info?.publisher : null,
    g.last ? "Última partida • " + date(g.last) : null,
  ]
    .filter(Boolean)
    .join("  /  ");
  sourceInfo(null);
  const art = by("art");
  function background(data) {
    art.style.backgroundImage = data ? 'url("' + data + '")' : "none";
    art.classList.toggle("emptyart", !data);
  }
  by("hero").style.setProperty("--hue", parseInt(g.id.slice(0, 4), 16) % 360);
  background(api.cover(g.id));
  by("play").innerHTML =
    '<i data-lucide="play"></i>' + (g.saves?.[0] ? "Continuar" : "Jogar");
  by("fav").innerHTML = '<i data-lucide="heart"></i>';
  by("fav").classList.toggle("liked", !!g.fav);
  icons();
  if (db.remote && g.info?.title)
    loadTimer = setTimeout(() => {
      const current = () => token === ticket && featured === g;
      if (!current()) return;
      getFeature(g, "image").then((data) => {
        if (current() && data) background(data);
      });
      getFeature(g, "text").then((info) => {
        if (current() && info) sourceInfo(info);
      });
    }, 260);
}
function selectGame(g, save) {
  if (!by("rom-" + g.id) || modal.open || !by("player").hidden) return;
  clearTimeout(hoverTimer);
  if (save) {
    db.selected = g.id;
    persist();
  }
  if (featured !== g) {
    $(".tile.selected")?.classList.remove("selected");
    featured = g;
    by("rom-" + g.id).classList.add("selected");
    hero(g);
  }
}
click("details", () => showGame(featured));
click("source", () => {
  if (previewPage) api.article(previewPage.page);
});
const visibleCovers =
  typeof IntersectionObserver === "undefined"
    ? null
    : new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) {
              const tile = entry.target;
              visibleCovers.unobserve(tile);
              if (tile.isConnected && tile.game) paint(tile, tile.game, true);
            }
        },
        { root: $("article"), rootMargin: "400px" },
      );
function paint(tile, g, visible = false) {
  tile.replaceChildren();
  tile.title = titleOf(g) + " — " + g.name;
  const cover = node("div", "", tile, "cover");
  tile.game = g;
  if (visibleCovers && !visible) visibleCovers.observe(tile);
  const src = !visibleCovers || visible ? api.cover(g.id) : "";
  if (src) {
    let img = node("img", "", cover);
    img.loading = "lazy";
    img.src = src;
  } else {
    cover.classList.add("abstract");
    cover.textContent = titleOf(g);
  }
  node("b", (g.fav ? "♥ " : "") + titleOf(g), tile);
  node(
    "small",
    summary(g) || (busy.has(g.id) ? "Buscando dados…" : "Super Nintendo"),
    tile,
  );
}
function render() {
  document.body.classList.remove("teal", "gold");
  if (db.theme) document.body.classList.add(db.theme);
  by("title").textContent = page ? menu[page][0] : "Minha biblioteca";
  [...$("nav").children].forEach((el, i) =>
    el.classList.toggle("on", i === page),
  );
  const search = by("search").value.toLowerCase();
  let games = db.games.filter(
    (g) =>
      !g.hidden &&
      [g.name, titleOf(g), g.info?.genre, g.info?.publisher].some((t) =>
        t?.toLowerCase().includes(search),
      ) &&
      [true, g.fav, g.last, Object.keys(g.saves || {}).length][page],
  );
  if (page >= 2) games.sort((a, b) => b.last - a.last);
  clearTimeout(hoverTimer);
  featured =
    games.find((g) => g.id === db.selected) ||
    games.slice().sort((a, b) => (b.last || 0) - (a.last || 0))[0];
  by("hero").hidden = !featured;
  if (featured) hero(featured);
  const cards = by("cards");
  visibleCovers?.disconnect();
  cards.replaceChildren();
  cards.classList.toggle("list", !!db.list);
  by("grid").classList.toggle("on", !db.list);
  by("list").classList.toggle("on", !!db.list);
  $(".row h3").textContent = "Todos os jogos · " + games.length;
  for (let g of games) {
    const tile = node("div", "", cards, "tile");
    tile.id = "rom-" + g.id;
    tile.tabIndex = 0;
    paint(tile, g);
    tile.classList.toggle("selected", g === featured);
    tile.onmouseenter = () => {
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => selectGame(g, false), 190);
    };
    tile.onmouseleave = () => clearTimeout(hoverTimer);
    tile.onfocus = () => selectGame(g, false);
    tile.onclick = () => selectGame(g, true);
    tile.ondblclick = () => showGame(g);
    tile.oncontextmenu = (e) => {
      e.preventDefault();
      selectGame(g, true);
      showGame(g);
    };
    tile.onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        selectGame(g, true);
        showGame(g);
        return;
      }
      const cols = db.list ? 1 : 5;
      const step = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: -cols,
        ArrowDown: cols,
      }[e.key];
      if (step) {
        e.preventDefault();
        const next =
          cards.children[
            Array.prototype.indexOf.call(cards.children, tile) + step
          ];
        if (next) {
          next.focus();
          next.scrollIntoView?.({ block: "nearest" });
        }
      }
    };
  }
  if (!games.length) {
    let empty = node("div", "", cards, "empty");
    if (!page && !search) {
      node("h3", "Sua biblioteca começa aqui", empty);
      node(
        "p",
        "Escolha uma pasta ou arquivos .sfc, .smc e .zip. O WICOS busca as capas e os dados dos jogos automaticamente.",
        empty,
      );
      action("＋ Adicionar ROM", () => by("add").click(), empty).className =
        "primary";
    } else node("p", "Nenhum jogo encontrado.", empty);
  }
  icons();
}
click("play", () => start(featured, featured.saves?.[0] ? 0 : undefined));
click("fav", () => favorite(featured));
by("search").oninput = render;
for (let id of ["grid", "list"])
  click(id, () => {
    db.list = id === "list";
    persist();
    render();
  });
function controls() {
  panel("Controles · Jogador " + (selected + 1));
  let row = node("div", "", content, "line");
  for (let i of [0, 1])
    action(
      "Jogador " + (i + 1),
      () => {
        selected = i;
        remap = null;
        controls();
      },
      row,
    );
  node(
    "small",
    "Clique no comando e pressione uma tecla ou botão. Esc cancela. Os controles seguem a ordem de conexão.",
    content,
  );
  buttons.forEach((t, i) => {
    let line = node("div", "", content, "line");
    let l = node("span", t, line);
    l.style.width = "6vw";
    for (let kind of ["keys", "pads"])
      action(
        (kind === "keys" ? "" : "Botão ") + db[kind][selected][i],
        (e) => {
          remap = { kind, i };
          e.currentTarget.textContent = "Pressione…";
        },
        line,
      );
  });
  action("Restaurar padrões", () => {
    db.keys[0] = defaults.slice();
    db.pads = [padDefault.slice(), padDefault.slice()];
    db.keys[1] = [
      "KeyG",
      "KeyT",
      "KeyV",
      "KeyB",
      "KeyI",
      "KeyK",
      "KeyJ",
      "KeyL",
      "KeyH",
      "KeyY",
      "KeyU",
      "KeyO",
    ];
    persist();
    controls();
  });
}
click("controls", controls);
function settings() {
  panel("Configurações");
  function option(t, k, values) {
    let row = node("div", t, content, "line"),
      sel = node("select", "", row);
    values.forEach(([v, label]) => {
      let o = node("option", label, sel);
      o.value = v;
      o.selected = db[k] === v;
    });
    sel.onchange = () => {
      db[k] = values[sel.selectedIndex][0];if(k==="remote"){api.remote(db.remote);if(db.remote)retry()}
      persist();
      render();
    };
  }
  node("small","Capas, imagens e textos online enviam títulos públicos e seu IP ao Libretro, GitHub e Wikipédia. Desligue para usar apenas o catálogo local. Veja PRIVACY.md.",content)
  db.remote ??= false
  option("Dados online","remote",[[false,"Desativados"],[true,"Ativados"]])
  option("Tema", "theme", [
    ["", "Violeta"],
    ["teal", "Jade"],
    ["gold", "Âmbar"],
  ]);
  option("Resolução de saída", "res", [
    [0, "Nativa"],
    [1080, "Full HD · 1080p"],
    [2160, "4K · 2160p"],
  ]);
  option("Filtro", "effect", [
    [undefined, "Pixels nítidos"],
    ["smooth", "Suave"],
    ["crt", "TV de tubo"],
  ]);
  const v = node("input", "", node("div", "Volume", content, "line"));
  v.type = "range";
  v.value = db.volume;
  v.oninput = () => {
    db.volume = +v.value;
    persist();
  };
  action("Verificar atualizações", showUpdates).id = "updates";
  updateBadge();
  action("Servidor de salas", () => roomSettings(settings));
  action("Site oficial • wicos.online", () => showOfficial(true)).id = "website-settings";
  const support = action("Apoiar o projeto", showSupport);
  support.id = "support";
  support.insertAdjacentHTML("afterbegin", '<i data-lucide="heart" aria-hidden="true"></i>');
  icons();
  action("Abrir pasta de dados", () => api.win("data"));
  action("Buscar dados e capas pendentes", () => {
    modal.close();
    retry();
  });
  node(
    "p",
    "F5 salva • F8 carrega • Espaço pausa • R rebobina • Tab acelera • F11 tela cheia • Esc volta. Use ROMs .sfc, .smc ou ZIP.",
    content,
  );
  node("small", "WICOS SNES 0.4.9 • bsnes 115.1 • GPLv3+", content);
}
click("official-site", () => showOfficial());
click("settings", settings);
api.remote(db.remote===true);
render();

click("progress", retry);
retry();
window.addEventListener("online", retry);
if (db.autoUpdates === true) checkVersion(true);
