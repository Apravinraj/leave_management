@REM ----------------------------------------------------------------------------
@REM Maven Start Up Batch script
@REM ----------------------------------------------------------------------------
@echo off
setlocal

set MAVEN_PROJECTBASEDIR=%~dp0
if "%MAVEN_PROJECTBASEDIR:~-1%"=="\" set MAVEN_PROJECTBASEDIR=%MAVEN_PROJECTBASEDIR:~0,-1%

set MAVEN_CONFIG=%MAVEN_PROJECTBASEDIR%\.mvn

@REM Find java.exe
if not "%JAVA_HOME%"=="" goto setJavaHome
set JAVA_EXE=java.exe
goto checkJava

:setJavaHome
set JAVA_EXE=%JAVA_HOME%\bin\java.exe

:checkJava
where.exe java >nul 2>nul
if %ERRORLEVEL% equ 0 (
    set JAVA_EXE=java.exe
    goto runMaven
)


echo ERROR: java.exe not found in PATH or JAVA_HOME.
exit /b 1

:runMaven
set WRAPPER_JAR=%MAVEN_PROJECTBASEDIR%\.mvn\wrapper\maven-wrapper.jar
set WRAPPER_LAUNCHER=org.apache.maven.wrapper.MavenWrapperMain

if exist "%WRAPPER_JAR%" goto runWrapper

echo Downloading Maven Wrapper...
powershell -Command "Invoke-WebRequest -Uri 'https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.2.0/maven-wrapper-3.2.0.jar' -OutFile '%WRAPPER_JAR%'"

:runWrapper
"%JAVA_EXE%" -Dmaven.multiModuleProjectDirectory="%MAVEN_PROJECTBASEDIR%" -classpath "%WRAPPER_JAR%" %WRAPPER_LAUNCHER% %*

