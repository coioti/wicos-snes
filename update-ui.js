let updateState = {state:"idle"};
function updateBadge() {
  const ready = updateState.state === "available";
  by("settings").classList.toggle("new-version", ready);
  by("settings").title = ready ? "Atualização disponível • " + updateState.version : "";
  const button = by("updates");
  if (button) button.textContent = ready ? "Atualizar para " + updateState.version : "Verificar atualizações";
}
async function checkVersion() {
  if (["checking","downloading"].includes(updateState.state)) return;
  updateState = {state:"checking"};
  paintUpdate();
  try { updateState = await api.checkUpdate(); }
  catch { updateState = {state:"error"}; }
  updateBadge();
  paintUpdate();
}
function showUpdates() {
  panel("Atualizações");
  modal.scrollTop = 0;
  node("strong", "WICOS SNES 0.4.2  ·  Windows x64", content);
  node("p", "Consulte as versões estáveis no GitHub. O download e a instalação dependem da sua confirmação.", content);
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
  if (updateState.state === "available") paintUpdate();
  else if (updateState.state === "checking") paintUpdate();
  else checkVersion();
}
function paintUpdate() {
  const actions = by("update-actions");
  if (!actions) return;
  const {state,version,size} = updateState;
  const available = state === "available";
  by("update-status").textContent = ({
    checking:"Consultando o GitHub…",
    current:"Nenhuma versão estável mais recente disponível.",
    available:"Versão " + version + " disponível · " + Math.ceil(size / 1048576) + " MiB",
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
  if (available) {
    node("small","Salve sua partida. Após a verificação, você poderá fechar o emulador e continuar pelo instalador do Windows.",actions);
    action("Baixar atualização", downloadVersion, actions).className = "primary-update";
  } else if (state !== "checking") action("Verificar novamente", checkVersion, actions);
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
