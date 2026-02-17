@echo off
echo Clearing Expo cache to update splash screen...
echo.

REM Delete Expo cache
if exist .expo rmdir /s /q .expo
echo Deleted .expo folder

REM Delete node_modules cache
if exist node_modules\.cache rmdir /s /q node_modules\.cache
echo Deleted node_modules\.cache folder

REM Clear Metro bundler cache
if exist %TEMP%\metro-* rmdir /s /q %TEMP%\metro-*
echo Cleared Metro cache

REM Clear Expo cache in temp
if exist %LOCALAPPDATA%\Expo rmdir /s /q %LOCALAPPDATA%\Expo
echo Cleared Expo local cache

echo.
echo Cache cleared! Now run: npx expo start -c
echo.
pause
