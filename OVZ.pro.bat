@echo off
setlocal
set "HTML=%~dp0src\index.html"

if not exist "%HTML%" (
  echo No se encontro src\index.html en "%~dp0"
  pause
  exit /b 1
)

for %%P in (
  "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
  "%ProgramFiles%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
  "%ProgramFiles%\BraveSoftware\Brave-Browser\Application\brave.exe"
) do (
  if exist %%P (
    start "" %%P --app="file:///%HTML:\=/%"
    exit /b
  )
)

echo No se encontro Edge, Chrome ni Brave instalados.
pause