"""Include the sources used by the libretro build without unrelated test ROMs or apps."""
import sys,zipfile
with zipfile.ZipFile('build/upstream.zip') as src,zipfile.ZipFile(sys.argv[1],'w',zipfile.ZIP_DEFLATED) as dst:
    for item in src.infolist():
        rel=item.filename.split('/',1)[-1]
        if rel.startswith(('bsnes/gb/.github/','bsnes/gb/iOS/','bsnes/gb/HexFiend/','bsnes/target-bsnes/','extras/')):continue
        if rel.lower().endswith(('.gb','.gbc','.rom','.sfc','.smc')):continue
        if not item.is_dir(): dst.writestr(item,src.read(item))
