# Componentes e atribuições

- WICOS SNES, código e arte própria, GPL-3.0-or-later. Ícone criado com auxílio de IA. Sem vínculo com Nintendo.
- [bsnes](https://github.com/bsnes-emu/bsnes/tree/11fa5e7608b6cc887d900541feef38a5947a8c6f), byuu e colaboradores, GPL-3.0-or-later. O pacote inclui as fontes do núcleo, sem os aplicativos e cartuchos de teste alheios à compilação, as licenças de bsnes e SameBoy e o aviso de libco/nall. Compilação e ligação em tools/build.sh. O arquivo original é baixado e verificado por tools/build.sh.
- [Electron 45.8.3](https://github.com/electron/electron/releases/tag/v45.8.3), MIT e licenças Chromium preservadas em runtime. O binário do Electron é distribuído sem edição.
- Koffi, Lucide, yauzl e pend têm versões e integridades em package-lock.json e avisos em node_modules do pacote. NSIS e MinGW-w64 são usados na compilação.
- Os índices adaptados de [Libretro Database](https://github.com/libretro/libretro-database) e [nomes das miniaturas](https://github.com/libretro-thumbnails/Nintendo_-_Super_Nintendo_Entertainment_System) foram filtrados para SNES por catalog.py. Dados do catálogo sob CC BY-SA 4.0, conforme LICENSE-catalog.txt. Os índices são dados separados do código. Imagens externas não acompanham o repositório. Trechos da Wikipédia em português, quando habilitados, são creditados no programa e podem ser abreviados.
- Consulte PRIVACY.md sobre consultas opcionais. Antes de publicar, verifique as licenças dos componentes e a permissão de redistribuição de qualquer conteúdo que adicionar.
