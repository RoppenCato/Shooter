@echo off
rem Double-click to play: starts the game's server if it is not running, and opens the game in the browser.
rem Works after a restart of the PC, without the Claude app. (Wade, GD)
title Long Gone - leave this window open while you play
cd /d "%~dp0Game Developer"

curl.exe -s -o nul --max-time 3 http://localhost:5180/
if not errorlevel 1 (
  start "" http://localhost:5180/
  exit /b
)

echo.
echo   Long Gone is starting. The game opens in your browser in a moment.
echo   Leave this window open while you play. Close it when you are done.
echo.
call npm start
echo.
echo   The game has stopped. If you did not close it yourself, send Wade a picture of this window.
pause
