set PATH=C:\msys64\ucrt64\bin;%~dp0build\vcpkg_installed\x64-mingw-dynamic\debug\bin;%PATH%

rem cmake --preset default

cmake --build --preset default

.\build\3DAsciiFlower.exe
