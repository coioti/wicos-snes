#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p build dist
rev=11fa5e7608b6cc887d900541feef38a5947a8c6f
fetch() {
  if [[ ! -f "$1" ]]; then
    curl --retry 3 --fail --location --proto '=https' --proto-redir '=https' "$2" -o "$1.part"
    mv "$1.part" "$1"
  fi
  echo "$3  $1" | sha256sum -c -
}
fetch build/upstream.zip "https://codeload.github.com/bsnes-emu/bsnes/zip/$rev" cbf01dc6680d731f23eadbf3a07bf350128b8c39e1f3b6b274e8a5755c13e337
fetch build/electron-45.zip https://github.com/electron/electron/releases/download/v45.8.3/electron-v45.8.3-win32-x64.zip ecd177071a451c969516cc945187ea1c9dcd5c95804c852081e8d36a994c7600
work=$(mktemp -d "$PWD/build/job.XXXXXXXX")
echo "$work" > build/last-job
unzip -q build/upstream.zip -d "$work"
src="$work/bsnes-$rev"
cxx=x86_64-w64-mingw32-g++-posix
(
 cd "$src/bsnes"
 mkdir -p obj out
 make -j4 target=libretro platform=windows binary=library local=false compiler="$cxx"
 # Relink statically to avoid requiring a MinGW installation on the user's PC.
 "$cxx" -shared -static -s -o out/bsnes_libretro.dll obj/*.o -Wl,--no-undefined -Wl,--version-script=target-libretro/link.T -fopenmp -lgomp -mthreads -lpthread -lws2_32 -lole32 -mwindows
 x86_64-w64-mingw32-objdump -p out/bsnes_libretro.dll > "$work/exports.txt"
 grep -q 'retro_load_game' "$work/exports.txt"
 if grep -Ei 'DLL Name: lib(gcc|winpthread|stdc|gomp)' "$work/exports.txt"; then exit 1; fi
)
bash tools/stage.sh "$work" "$src"
