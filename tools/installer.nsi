Unicode True
!include "MUI2.nsh"
Name "WICOS SNES"
OutFile "dist/WICOS-SNES-Setup-0.4.2.exe"
InstallDir "$LOCALAPPDATA\Programs\WICOS SNES"
RequestExecutionLevel user
SetCompressor zlib
!define MUI_ICON "assets/wicos.ico"
!define MUI_UNICON "assets/wicos.ico"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\WICOS-SNES"
VIProductVersion "0.4.2.0"
VIAddVersionKey "ProductName" "WICOS SNES"
VIAddVersionKey "ProductVersion" "0.4.2.0"
VIAddVersionKey "FileVersion" "0.4.2.0"
VIAddVersionKey "FileDescription" "WICOS SNES Setup"
VIAddVersionKey "OriginalFilename" "WICOS-SNES-Setup-0.4.2.exe"
VIAddVersionKey "LegalCopyright" "WICOS SNES contributors • GPL-3.0-or-later"
!define MUI_WELCOMEPAGE_TEXT "Feche o WICOS SNES antes de continuar. A instalação cria um atalho no menu Iniciar e preserva seus jogos. As consultas online são opcionais e começam desligadas."
!insertmacro MUI_PAGE_WELCOME
!define MUI_PAGE_HEADER_TEXT "Privacidade e armazenamento"
!define MUI_PAGE_HEADER_SUBTEXT "Você pode usar o catálogo local sem ativar consultas online."
!define MUI_LICENSEPAGE_BUTTON "Continuar"
!define MUI_LICENSEPAGE_TEXT_BOTTOM "Consulte a política antes de continuar. Em Configurações, use Dados online para alterar sua escolha."
!insertmacro MUI_PAGE_LICENSE "${WORK}/privacy.txt"
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_RUN "$INSTDIR\WICOS-SNES.exe"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "PortugueseBR"
Section
 SetShellVarContext current
 SetOutPath "$INSTDIR"
 File /r "${STAGE}/*"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 CreateShortcut "$SMPROGRAMS\WICOS SNES.lnk" "$INSTDIR\WICOS-SNES.exe"
 WriteRegStr HKCU "${UNKEY}" "DisplayName" "WICOS SNES"
 WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "0.4.2"
 WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\WICOS-SNES.exe"
 WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
SectionEnd
Section "Uninstall"
 SetShellVarContext current
 Delete "$SMPROGRAMS\WICOS SNES.lnk"
 !include "${WORK}/remove.nsh"
 DeleteRegKey HKCU "${UNKEY}"
 Delete "$INSTDIR\Uninstall.exe"
 RMDir "$INSTDIR"
SectionEnd
