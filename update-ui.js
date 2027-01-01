let updateState = {state:"idle"};
const selectedChannel = () => db.updateChannel === "beta" ? "beta" : "stable";

function updateBadge() {
  const ready = updateState.state === "available";
  by("settings").classList.toggle("new-version", ready);
  by("settings").title = ready ? "Atualização disponível • " + updateState.version : "";
  const button = by("updates");
  if (button) button.textContent = ready ? "Ver novidades da versão " + updateState.version : "Verificar atualizações";
  if (!ready) by("new-release")?.remove();
}
function announceRelease() {
  by("new-release")?.remove();
  const box = node("div","",document.body,"release-alert");
  box.id = "new-release";
  box.setAttribute("aria-label","Nova versão disponível");
  const text = node("div","",box);
  text.setAttribute("role","status");
  node("strong","WICOS SNES " + updateState.version + " disponível",text);
  node("small",updateState.beta ? "Beta · Pré-lançamento" : "Versão estável",text);
  action("Ver novidades",showUpdates,box);
  action("Agora não",()=>box.remove(),box);
}
async function checkVersion(startup = false) {
  if (["checking","downloading","opening"].includes(updateState.state)) return;
  updateState = {state:"checking"};
  updateBadge();
  paintUpdate();
  try { updateState = await api.checkUpdate(selectedChannel()); }
  catch { updateState = {state:"error"}; }
  updateBadge();
  paintUpdate();
  if (startup === true && updateState.state === "available" && !by("update-status")) announceRelease();
}
function showUpdates() {
  by("new-release")?.remove();
  panel("Atualizações");
  modal.scrollTop = 0;
  node("small","WICOS SNES 0.4.9  ·  Windows x64",content);
  const row = node("label","Canal de atualização",content,"line");
  const select = node("select","",row);
  select.id = "update-channel";
  for (const [value,title] of [["stable","Estável"],["beta","Beta"]]) {
    const opt = node("option",title,select);
    opt.value = value;
  }
  select.value = selectedChannel();
  select.onchange = () => {
    db.updateChannel = select.value;
    persist();
    checkVersion();
  };
  node("small","",content).id = "channel-info";
  const label = node("label", "", content, "auto-update");
  const toggle = node("input", "", label);
  toggle.type = "checkbox";
  toggle.checked = db.autoUpdates === true;
  toggle.onchange = () => { db.autoUpdates = toggle.checked; persist(); };
  label.append("Verificar ao abrir o WICOS SNES");
  const status = node("p", "", content);
  status.id = "update-status";
  status.setAttribute("role","status");
  node("div","",content).id = "update-actions";
  officialButton(content, "news", "Histórico de versões", "newspaper");
  officialButton(content, "download", "Downloads e SHA-256", "download");
  icons();
  if (["available","checking"].includes(updateState.state)) paintUpdate();
  else checkVersion();
}
function paintUpdate() {
  const actions = by("update-actions");
  if (!actions) return;
  const {state,version,size,beta,notes} = updateState;
  by("update-channel").disabled = ["checking","downloading","opening"].includes(state);
  by("channel-info").textContent = selectedChannel()==="beta"
    ? "Inclui versões estáveis e pré-lançamentos. Recursos em teste podem apresentar falhas."
    : "Somente versões estáveis. Trocar de canal mantém a versão instalada.";
  by("update-status").textContent = ({
    checking:"Consultando o GitHub…",
    current:selectedChannel()==="beta" ? "Nenhuma versão mais recente no canal Beta." : "Nenhuma versão estável mais recente disponível.",
    available:"Versão " + version + (beta ? " · Beta" : " · Estável") + " · " + Math.ceil(size / 1048576) + " MiB",
    downloading:"Baixando o instalador…",
    cancelled:"Atualização cancelada. Sua versão continua instalada.",
    opening:"Abrindo o instalador…",
    invalid:"Não foi possível validar o instalador. Instalação bloqueada.",
    busy:"Encerre a partida ou aguarde a importação e tente novamente.",
    error:"Falha na consulta ou no download. Confira a conexão e tente novamente.",
    launch:"O Windows não abriu o instalador. A versão atual foi mantida."
  })[state];
  actions.replaceChildren();
  if (state === "downloading") {
    const bar = node("progress","",actions);
    bar.max = 100;
    bar.setAttribute("aria-label","Download do instalador");
    action("Cancelar download", () => api.cancelUpdate(), actions);
    return;
  }
  if (state === "opening") return;
  if (state === "available") {
    node("strong","O que mudou",actions);
    const summary = node("div",notes || "O projeto não publicou notas para esta versão.",actions,"release-notes");
    summary.tabIndex = 0;
    node("small","Salve sua partida. Após o download e a verificação, você decide se quer abrir o instalador.",actions);
    action("Baixar atualização", downloadVersion, actions).className = "primary-update";
  }
  if (state !== "checking") action("Verificar novamente", () => checkVersion(), actions);
  action("← Voltar às configurações", () => { settings(); by("updates").focus(); }, actions);
}
async function downloadVersion() {
  updateState = {state:"downloading"};
  updateBadge();
  paintUpdate();
  const closeButton = modal.querySelector("form button");
  closeButton.disabled = true;
  modal.oncancel = event => { event.preventDefault(); api.cancelUpdate(); };
  try {
    updateState = await api.downloadUpdate(pct => {
      const bar = $("#update-actions progress");
      if (!bar) return;
      bar.value = pct;
      by("update-status").textContent = pct === 100 ? "Conferindo o instalador…" : "Baixando · " + pct + "%";
    });
  } catch { updateState = {state:"error"}; }
  finally { closeButton.disabled = false; modal.oncancel = null; }
  paintUpdate();
}
