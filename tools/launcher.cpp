// WICOS SNES, GPL-3.0-or-later. Only launch the bundled runtime, never forward arguments.
#include <windows.h>
#include <string>
int WINAPI wWinMain(HINSTANCE, HINSTANCE, PWSTR, int) {
    wchar_t buf[32768];
    DWORD n = GetModuleFileNameW(nullptr,buf,32768);
    if (!n || n >= 32768) return 1;
    std::wstring dir(buf,n);
    dir.resize(dir.find_last_of(L'\\')+1);
    dir += L"runtime";
    std::wstring exe = dir+L"\\electron.exe", cmd = L"\""+exe+L"\"";
    STARTUPINFOW si{}; si.cb=sizeof(si);
    PROCESS_INFORMATION pi{};
    if (!CreateProcessW(exe.c_str(),cmd.data(),nullptr,nullptr,FALSE,0,nullptr,dir.c_str(),&si,&pi)) {
        MessageBoxW(nullptr,L"Falha ao iniciar. Reinstale o pacote completo.",L"WICOS SNES",MB_ICONERROR);
        return 1;
    }
    CloseHandle(pi.hThread);
    CloseHandle(pi.hProcess);
    return 0;
}
