@echo off
setlocal
cd /d "%~dp0"
set "RUNTIME="
for /f "delims=" %%N in ('where node.exe 2^>nul') do if not defined RUNTIME set "RUNTIME=%%N"
if not defined RUNTIME if exist "C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1218-836-0_26.1218.836.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe" set "RUNTIME=C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1218-836-0_26.1218.836.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe"
if not defined RUNTIME (
 echo Please install Node.js 22 or newer from https://nodejs.org/
 pause
 exit /b 1
)
"%RUNTIME%" launch.mjs --open
if errorlevel 1 pause

