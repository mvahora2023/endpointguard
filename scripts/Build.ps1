[CmdletBinding()]
param()
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Push-Location $root
try {
    # Compare generator output to the bundled reproducible baseline.
    $before = @{}
    Get-ChildItem fixtures -Filter '*.tsv' | ForEach-Object {
        $before[$_.Name] = (Get-FileHash $_.FullName -Algorithm SHA256).Hash
    }
    & ./scripts/Generate.ps1
    foreach ($name in $before.Keys) {
        $after = (Get-FileHash (Join-Path fixtures $name) -Algorithm SHA256).Hash
        if ($before[$name] -ne $after) { throw "Fixture changed: $name. Review before publishing." }
    }
    Write-Host 'PASS PowerShell fixture byte-for-byte reproduction'
    if (Get-Command javac -ErrorAction SilentlyContinue) {
        New-Item -ItemType Directory -Force build | Out-Null
        & javac -encoding UTF-8 -d build src/Lab.java
        if ($LASTEXITCODE -ne 0) { throw 'Java compile failed' }
        & java -cp build Lab fixtures --test
        if ($LASTEXITCODE -ne 0) { throw 'Java tests failed' }
        & java -cp build Lab fixtures docs/data.js
    } else {
        # Java 21 source-file mode compiles and executes in memory.
        & java src/Lab.java fixtures --test
        if ($LASTEXITCODE -ne 0) { throw 'Java tests failed' }
        & java src/Lab.java fixtures docs/data.js
    }
    if ($LASTEXITCODE -ne 0) { throw 'Java generation failed' }
    if (Get-Command node -ErrorAction SilentlyContinue) {
        & node --check docs/app.js
        if ($LASTEXITCODE -ne 0) { throw 'JavaScript syntax failed' }
        & node tests/check-ui.cjs
        if ($LASTEXITCODE -ne 0) { throw 'JavaScript tests failed' }
    } else { Write-Host 'SKIP JavaScript tests: Node.js unavailable' }
    Write-Host 'Build complete. Open docs/index.html in your browser.'
} finally { Pop-Location }
