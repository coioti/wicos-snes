const { app, BrowserWindow, ipcMain, dialog, shell } = require("electron"),
  path = require("path");
process.env.OMP_NUM_THREADS = "1";
require("fs").mkdirSync(path.join(app.getPath("appData"), "WICOS SNES"), {
  recursive: true,
});
app.setPath("userData", path.join(app.getPath("appData"), "WICOS SNES"));
app.setName("WICOS SNES");
if (process.platform === "win32") app.setAppUserModelId("br.com.wicos.snes");
const {parseInvite}=require("./invite");
const invitation=args=>args.map(parseInvite).find(Boolean);
let pendingInvite=invitation(process.argv), inviteWindow;
app.on("second-instance",(_,args)=>{
  const code=invitation(args);
  if (inviteWindow && !inviteWindow.isDestroyed()){
    if (inviteWindow.isMinimized()) inviteWindow.restore();
    inviteWindow.focus();
    if(code) inviteWindow.webContents.send("room-invite",code);
  } else if(code) pendingInvite=code;
});
if (!app.requestSingleInstanceLock()) app.quit();
else
  app.whenReady().then(() => {
    const w = new BrowserWindow({
      icon: path.join(__dirname, "assets", "wicos.ico"),
      width: 1500,
      height: 870,
      minWidth: 960,
      minHeight: 620,
      frame: false,
      backgroundColor: "#101222",
      webPreferences: {
        preload: path.join(__dirname, "preload.js"),
        sandbox: false,
        contextIsolation: true,
        nodeIntegration: false,
        backgroundThrottling: false,
      },
    });
    w.webContents.setWindowOpenHandler(() => ({ action: "deny" }));
    w.webContents.on("will-navigate", (e) => e.preventDefault());
    w.webContents.session.setPermissionRequestHandler((wc, p, cb) => cb(false));
    ipcMain.on("dir", (e) => (e.returnValue = app.getPath("userData")));
    ipcMain.handle(
      "rom",
      async () =>
        (
          await dialog.showOpenDialog(w, {
            properties: ["openFile", "multiSelections"],
            filters: [
              { name: "Super Nintendo", extensions: ["sfc", "smc", "zip"] },
            ],
          })
        ).filePaths,
    );
    ipcMain.handle(
      "folder",
      async () =>
        (
          await dialog.showOpenDialog(w, {
            title: "Adicionar pasta e subpastas",
            properties: ["openDirectory"],
          })
        ).filePaths,
    );
    ipcMain.on("window", (e, a) => {
      if (a === "min") w.minimize();
      if (a === "max") w.isMaximized() ? w.unmaximize() : w.maximize();
      if (a === "quit") w.close();
      if (a === "full") w.setFullScreen(!w.isFullScreen());
      if (a === "data") shell.openPath(app.getPath("userData"));
    });
    let remote=false
    ipcMain.on("remote",(_,enabled)=>{remote=enabled===true})
    ipcMain.handle("synopsis", (_, name) => !remote?null:
      require("./synopsis").search(name, (url, options) =>
        require("electron").net.fetch(url, options),
      ),
    );
    ipcMain.handle("open-official", (event, key) => {
      if (event.sender !== w.webContents || event.senderFrame !== w.webContents.mainFrame) return false;
      return require("./official")(shell, key);
    });
    ipcMain.on("article", (_, id) => {
      if (Number.isSafeInteger(id) && id > 0)
        shell.openExternal("https://pt.wikipedia.org/?curid=" + id);
    });
    ipcMain.handle("artwork", async (_, name, kind = "box") => {
      if(!remote)return null
      const b = await require("./catalog").download(
        name,
        (url, opts) => require("electron").net.fetch(url, opts),
        kind,
      );
      if (!b) return null;
      let img = require("electron").nativeImage.createFromBuffer(b);
      if (img.isEmpty()) return null;
      const { width, height } = img.getSize();
      if (Math.max(width, height) > 740)
        img = img.resize(width >= height ? { width: 740 } : { height: 740 });
      return img.toJPEG(90);
    });
    require("./updater").register(w, {app, ipcMain, shell, dialog});
    ipcMain.handle("room-signal", (event, base, data) => {
      if (event.sender !== w.webContents || event.senderFrame !== w.webContents.mainFrame) return {status:403};
      return require("./signal-client").signal(base,data);
    });
    w.webContents.once("did-finish-load",()=>{
      inviteWindow=w;
      if (pendingInvite) w.webContents.send("room-invite",pendingInvite);
      pendingInvite=null;
    });
    w.loadFile("index.html");
  });
