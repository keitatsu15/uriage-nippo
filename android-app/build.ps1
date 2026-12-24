# Builds the APK on Windows. Keep this file ASCII-only (Windows PowerShell 5.1).
# Needs a JDK and the tools under %USERPROFILE%\android-tools from Google:
#   build-tools_r34-windows.zip   -> build-tools\android-14
#   platform-34-ext7_r03.zip      -> platform\android-34
# Works in %USERPROFILE%\android-tools\work because some tools fail on non-ASCII paths.
# Result: %USERPROFILE%\android-tools\work\uriage-nippo.apk
$ErrorActionPreference = 'Stop'
$tools = Join-Path $env:USERPROFILE 'android-tools'
$bt    = Join-Path $tools 'build-tools\android-14'
$jar   = Join-Path $tools 'platform\android-34\android.jar'
$work  = Join-Path $tools 'work'

function Test-Step($name) { if ($LASTEXITCODE -ne 0) { throw "$name failed (exit $LASTEXITCODE)" } }

# Never create a new key: an APK signed with another key cannot update the installed app.
if (-not (Test-Path -LiteralPath "$PSScriptRoot\release.jks")) { throw 'release.jks not found. Put your own signing key here (never commit it).' }
if (-not $env:URIAGE_KS_PASS) { throw 'Set the key password in the environment variable URIAGE_KS_PASS.' }

if (Test-Path -LiteralPath $work) { Remove-Item -LiteralPath $work -Recurse -Force }
New-Item -ItemType Directory -Path "$work\obj", "$work\dex" | Out-Null
foreach ($n in 'AndroidManifest.xml', 'release.jks', 'res', 'assets', 'src') {
  Copy-Item -LiteralPath "$PSScriptRoot\$n" -Destination $work -Recurse
}

Push-Location $work
try {
  & "$bt\aapt.exe" package -f -M AndroidManifest.xml -S res -A assets -I $jar -F app.unaligned.apk
  Test-Step 'aapt package'
  # -parameters: without it, JDK 21 writes unnamed parameters that crash this version of d8.
  & javac -parameters -source 8 -target 8 -bootclasspath $jar -encoding UTF-8 -nowarn -Xlint:-options -d obj 'src\jp\uriage\nippo\MainActivity.java'
  Test-Step 'javac'
  $classes = Get-ChildItem obj -Recurse -Filter *.class | ForEach-Object { $_.FullName }
  & java -cp "$bt\lib\d8.jar" com.android.tools.r8.D8 --release --min-api 21 --lib $jar --output dex $classes
  Test-Step 'd8'
  Copy-Item dex\classes.dex classes.dex
  & "$bt\aapt.exe" add app.unaligned.apk classes.dex | Out-Null
  Test-Step 'aapt add'
  & "$bt\zipalign.exe" -f 4 app.unaligned.apk app.aligned.apk
  Test-Step 'zipalign'
  & java -jar "$bt\lib\apksigner.jar" sign --ks release.jks --ks-pass env:URIAGE_KS_PASS --key-pass env:URIAGE_KS_PASS --ks-key-alias uriage --min-sdk-version 21 --out uriage-nippo.apk app.aligned.apk
  Test-Step 'apksigner sign'
  & java -jar "$bt\lib\apksigner.jar" verify --print-certs uriage-nippo.apk
  Test-Step 'apksigner verify'
} finally {
  Remove-Item -LiteralPath "$work\release.jks" -Force -ErrorAction SilentlyContinue
  Pop-Location
}
Get-Item "$work\uriage-nippo.apk" | Select-Object FullName, Length
