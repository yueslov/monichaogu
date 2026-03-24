@echo off
chcp 65001 >nul
title 简炒模拟 - 自动构建 APK

echo ========================================
echo    简炒模拟 - 自动构建环境配置
echo ========================================
echo.

REM 设置安装目录
set "JAVA_DIR=C:\Program Files\Java\jdk-21"
set "ANDROID_DIR=%USERPROFILE%\AppData\Local\Android\Sdk"
set "PROJECT_DIR=%~dp0"

echo [1/5] 正在检查 JDK 安装...
if exist "%JAVA_DIR%\bin\java.exe" (
    echo      JDK 已安装: %JAVA_DIR%
) else (
    echo      错误: JDK 未找到，请检查安装路径
    pause
    exit /b 1
)
echo      完成!
echo.

REM 设置 JDK 路径
set "JDK_PATH=%JAVA_DIR%"
echo      JDK 路径: %JDK_PATH%
echo.

REM 下载 Android SDK Command Line Tools
echo [2/3] 正在下载 Android SDK...
powershell -Command "if (-not (Test-Path '%ANDROID_DIR%\cmdline-tools\latest\bin\sdkmanager.bat')) { [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; New-Item -ItemType Directory -Force -Path '%ANDROID_DIR%\cmdline-tools' | Out-Null; $ProgressPreference = 'SilentlyContinue'; Invoke-WebRequest -Uri 'https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip' -OutFile '%ANDROID_DIR%\cmdline-tools.zip'; Expand-Archive -Path '%ANDROID_DIR%\cmdline-tools.zip' -DestinationPath '%ANDROID_DIR%\cmdline-tools' -Force; Rename-Item '%ANDROID_DIR%\cmdline-tools\cmdline-tools' 'latest' -Force }"
echo      完成!
echo.

REM 安装 Android SDK 组件
echo [3/3] 正在安装 Android SDK 组件 (platform-tools, build-tools, platform-34)...
set "PATH=%JDK_PATH%\bin;%ANDROID_DIR%\cmdline-tools\latest\bin;%ANDROID_DIR%\platform-tools;%PATH%"
set "JAVA_HOME=%JDK_PATH%"
set "ANDROID_HOME=%ANDROID_DIR%"

REM 接受 Android SDK 许可证
echo 正在接受 Android SDK 许可证...
powershell -Command "& { echo 'y' | '%ANDROID_DIR%\cmdline-tools\latest\bin\sdkmanager.bat' --licenses }"
echo      许可证接受完成!

REM 安装必要的 SDK 组件
echo 正在安装 SDK 组件...
powershell -Command "& { echo 'y' | '%ANDROID_DIR%\cmdline-tools\latest\bin\sdkmanager.bat' 'platform-tools' 'platforms;android-34' 'build-tools;34.0.0' --sdk_root='%ANDROID_DIR%' }"
echo      组件安装完成!
echo.

REM 配置环境变量（仅当前命令窗口）
set "PATH=%JDK_PATH%\bin;%ANDROID_DIR%\cmdline-tools\latest\bin;%ANDROID_DIR%\platform-tools;%PATH%"
set "JAVA_HOME=%JDK_PATH%"
set "ANDROID_HOME=%ANDROID_DIR%"

echo ========================================
echo 环境配置完成！
echo ========================================
echo.
echo JDK 路径: %JDK_PATH%
echo Android SDK: %ANDROID_DIR%
echo.
echo 正在构建 APK...
echo.

REM 进入项目目录并构建
cd /d "%PROJECT_DIR%"
call npx expo prebuild --platform android --clean
call npx expo run:android --variant debug

echo.
echo ========================================
echo 构建完成！
echo APK 位置: android\app\build\outputs\apk\debug\app-debug.apk
echo ========================================
echo.
pause
