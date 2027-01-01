#!/usr/bin/env bash
set -euo pipefail
work=$1
src=$2
stage="$work/package"
app="$stage/runtime/resources/app"
mkdir -p "$app"
unzip -qo build/electron-45.zip -d "$stage/runtime" -x resources/default_app.asar
cp *.js *.html *.css *.json *.gz LICENSE* "$app/"
cp -r assets "$app/"
cp "$src/bsnes/out/bsnes_libretro.dll" "$app/"
cp "$src/LICENSE.txt" "$app/LICENSE-bsnes.txt"
cp "$src/bsnes/gb/LICENSE" "$app/LICENSE-sameboy.txt"
python3 tools/sources.py "$app/bsnes-source.zip"
cp --parents node_modules/koffi/{index.js,indirect.js,package.json,LICENSE.txt,build/koffi/win32_x64/koffi.node} node_modules/lucide/{dist/umd/lucide.min.js,LICENSE,package.json} "$app/"
cp -r node_modules/{pend,yauzl} "$app/node_modules/"
cp -r docs README.md README.en.md PRIVACY.md THIRD_PARTY.md SECURITY.md CODE_SIGNING.md CONTRIBUTING.md LEIA-ME.txt LICENSE "$stage/"
x86_64-w64-mingw32-windres --preprocessor=x86_64-w64-mingw32-gcc-posix --preprocessor-arg=-E --preprocessor-arg=-xc tools/launcher.rc -O coff -o "$work/icon.o"
x86_64-w64-mingw32-g++-posix -std=c++17 -municode -mwindows -static -s tools/launcher.cpp "$work/icon.o" -o "$stage/WICOS-SNES.exe"
python3 tools/manifest.py "$stage" > "$work/remove.nsh"
python3 -c 'import pathlib,sys; pathlib.Path(sys.argv[1]).write_text(pathlib.Path("PRIVACY.md").read_text().replace("\n","\r\n"),encoding="utf-16")' "$work/privacy.txt"
makensis -V2 -NOCD "-DSTAGE=$stage" "-DWORK=$work" tools/installer.nsi
(cd dist && sha256sum WICOS-SNES-Setup-0.4.9.exe > SHA256SUMS.txt)
