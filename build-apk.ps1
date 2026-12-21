param(
    [string]$Sdk = "$env:LOCALAPPDATA\Android\Sdk",
    [string]$Jdk = $env:JAVA_HOME,
    [string]$BuildTools = "36.0.0",
    [string]$Platform = "android-36",
    [string]$Output = "$PSScriptRoot\build\TruckTrainer-v0.9.0.apk"
)
$ErrorActionPreference = 'Stop'
if (-not $Jdk) { throw "Set JAVA_HOME or supply -Jdk." }
$bt = Join-Path $Sdk "build-tools\$BuildTools"
$android = Join-Path $Sdk "platforms\$Platform\android.jar"
$src = Join-Path $PSScriptRoot 'app\src\main'
$tmp = Join-Path $PSScriptRoot 'build'
New-Item -ItemType Directory -Force $tmp,"$tmp\classes","$tmp\dex" | Out-Null
Copy-Item -LiteralPath $android -Destination "$tmp\android.jar" -Force
$android="$tmp\android.jar"
function Check { if($LASTEXITCODE -ne 0){throw "Command failed: $LASTEXITCODE"} }
& "$bt\aapt2.exe" compile --dir "$src\res" -o "$tmp\resources.zip"; Check
& "$bt\aapt2.exe" link -o "$tmp\raw.apk" -I $android --manifest "$src\AndroidManifest.xml" -A "$src\assets" "$tmp\resources.zip"; Check
& "$Jdk\bin\javac.exe" -encoding UTF-8 --release 8 -classpath $android -d "$tmp\classes" "$src\java\com\trucktrainer\cdl\MainActivity.java"; Check
$env:JAVA_HOME=$Jdk
$classFiles=(Get-ChildItem -LiteralPath "$tmp\classes\com\trucktrainer\cdl" -Filter '*.class' -File).FullName
& "$bt\d8.bat" --lib $android --min-api 23 --output "$tmp\dex" $classFiles; Check
& "$Jdk\bin\jar.exe" uf "$tmp\raw.apk" -C "$tmp\dex" classes.dex; Check
& "$bt\zipalign.exe" -f -p 4 "$tmp\raw.apk" "$tmp\aligned.apk"; Check
$key="$tmp\dev.keystore"
if (!(Test-Path -LiteralPath $key)) {
    & "$Jdk\bin\keytool.exe" -genkeypair -keystore $key -storepass android -keypass android -alias trucktrainer -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Truck Trainer Developer,O=Truck Trainer,C=US"; Check
}
& "$bt\apksigner.bat" sign --ks $key --ks-pass pass:android --key-pass pass:android --out $Output "$tmp\aligned.apk"; Check
& "$bt\apksigner.bat" verify --verbose $Output; Check
Get-Item -LiteralPath $Output | Select-Object FullName,Length
