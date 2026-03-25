@echo off
chcp 65001 >nul
title 华通证券 - 环境配置脚本

echo ========================================
echo    华通证券 - 配置 Java 和 Android SDK
echo ========================================
echo.
echo 此脚本将自动下载并配置:
echo   - JDK 21 (Java 开发环境)
echo   - Android SDK (Android 构建工具)
echo.
echo 预计下载时间: 10-20 分钟
echo.
pause

REM 设置安装目录
set "JAVA_DIR=C:\Java"
set "ANDROID_DIR=%USERPROFILE%\AppData\Local\Android\Sdk"

echo [1/6] 创建安装目录...
if not exist "%JAVA_DIR%" mkdir "%JAVA_DIR%"
if not exist "%ANDROID_DIR%" mkdir "%ANDROID_DIR%"
echo      完成!
echo.

REM 下载 JDK 21
echo [2/6] 下载 JDK 21 ( Azul Zulu, 约 180MB )...
echo      域名: cdn.azul.com
powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $ProgressPreference = 'SilentlyContinue'; Invoke-WebRequest -Uri 'https://cdn.azul.com/zulu/bin/zulu21.64.19-ca-jdk21.0.5-win64.zip' -OutFile '%JAVA_DIR%\jdk.zip'"
echo      完成!
echo.

REM 解压 JDK
echo [3/6] 解压 JDK...
powershell -Command "Expand-Archive -Path '%JAVA_DIR%\jdk.zip' -DestinationPath '%JAVA_DIR%' -Force; Get-ChildItem '%JAVA_DIR%\zulu*' | Select-Object -First 1 -ExpandProperty FullName" > temp_jdk.txt
set /p JDK_PATH=<temp_jdk.txt
del temp_jdk.txt
echo      JDK 路径: %JDK_PATH%
echo.

REM 下载 Android SDK Command Line Tools
echo [4/6] 下载 Android SDK Command Line Tools...
powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $ProgressPreference = 'SilentlyContinue'; Invoke-WebRequest -Uri 'https://dl.google.com/android/repository/commandlinetools-win-11076708_latest.zip' -OutFile '%ANDROID_DIR%\cmdline-tools.zip'"
echo      完成!
echo.

REM 解压并配置 Android SDK
echo [5/6] 配置 Android SDK...
powershell -Command "New-Item -ItemType Directory -Force -Path '%ANDROID_DIR%\cmdline-tools' | Out-Null; Expand-Archive -Path '%ANDROID_DIR%\cmdline-tools.zip' -DestinationPath '%ANDROID_DIR%\cmdline-tools' -Force; Move-Item '%ANDROID_DIR%\cmdline-tools\cmdline-tools' '%ANDROID_DIR%\cmdline-tools\latest' -Force"

REM 设置环境变量（临时）
set "PATH=%JDK_PATH%\bin;%ANDROID_DIR%\cmdline-tools\latest\bin;%ANDROID_DIR%\platform-tools;%PATH%"
set "JAVA_HOME=%JDK_PATH%"
set "ANDROID_HOME=%ANDROID_DIR%"

REM 安装 SDK 组件
echo [6/6] 安装 Android SDK 组件...
echo      - 接受许可协议...
echo y | "%ANDROID_DIR%\cmdline-tools\latest\bin\sdkmanager.bat" --licenses >nul 2>&1
echo      - 安装 platform-tools...
echo y | "%ANDROID_DIR%\cmdline-tools\latest\bin\sdkmanager.bat" "platform-tools" --sdk_root="%ANDROID_DIR%"
echo      - 安装 platform-34...
echo y | "%ANDROID_DIR%\cmdline-tools\latest\bin\sdkmanager.bat" "platforms;android-34" --sdk_root="%ANDROID_DIR%"
echo      - 安装 build-tools...
echo y | "%ANDROID_DIR%\cmdline-tools\latest\bin\sdkmanager.bat" "build-tools;34.0.0" --sdk_root="%ANDROID_DIR%"
echo      完成!
echo.

REM 保存环境变量配置到文件
echo ========================================
echo 环境配置完成！
echo ========================================
echo.
echo 重要信息:
echo   JDK 路径: %JDK_PATH%
echo   Android SDK: %ANDROID_DIR%
echo.
echo 请复制以下内容保存到系统环境变量:
echo.
echo [JAVA_HOME]
echo %JDK_PATH%
echo.
echo [ANDROID_HOME]  
echo %ANDROID_DIR%
echo.
echo [Path] 添加以下路径:
echo %JDK_PATH%\bin
echo %ANDROID_DIR%\cmdline-tools\latest\bin
echo %ANDROID_DIR%\platform-tools
echo.
echo ========================================
echo 配置完成！现在可以构建 APK 了
echo ========================================
echo.
echo 运行以下命令构建 APK:
echo   cd %~dp0
echo   npx expo prebuild --platform android
echo   npx expo run:android
echo.
pause
