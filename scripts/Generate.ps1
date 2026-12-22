[CmdletBinding()]
param()
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$out = Join-Path $root 'fixtures'
function Write-Fixture([string]$Name, [string]$Content) {
    [IO.Directory]::CreateDirectory($out) | Out-Null
    $normalized = $Content.TrimEnd([char[]]"`r`n").Replace("`r`n", "`n") + "`n"
    [IO.File]::WriteAllText((Join-Path $out $Name), $normalized, [Text.UTF8Encoding]::new($false))
}
Write-Fixture 'users.tsv' @'
id	client	role	state	mfa	permission
U-01	Aster Works	Staff	Active	Yes	Standard
U-02	Aster Works	Staff	Active	Yes	Admin
U-03	Boreal Studio	Support	Active	No	Support
U-04	Boreal Studio	Staff	Disabled	No	None
U-05	Cedar Lab	Staff	Active	Unknown	Standard
U-06	Cedar Lab	Support	Active	Yes	Support
U-07	Cedar Lab	Staff	Disabled	Yes	Standard
'@
Write-Fixture 'devices.tsv' @'
id	client	owner	encryption	updates	evidence
EP-01	Aster Works	U-01	Yes	Current	Present
EP-02	Aster Works	U-02	Yes	Current	Present
EP-03	Boreal Studio	U-03	No	Outdated	Present
EP-04	Boreal Studio	U-04	Yes	Current	Present
EP-05	Cedar Lab	U-05	Unknown	Unknown	Missing
EP-06	Cedar Lab	U-06	Yes	Current	Present
'@

function Invoke-DemoAccountChange {
    param([string]$Id,[string]$Time,[string]$User,
          [ValidateSet('Onboarding','Permission review','Offboarding')][string]$Action,
          [string]$Before)
    # Only computes an audit preview, never calls an account-management cmdlet.
    $after = 'Standard'; $result = 'Dry-run approved'
    if ($Action -eq 'Permission review') { $result = 'Dry-run proposed' }
    if ($Action -eq 'Offboarding') { $after = 'None' }
    @($Id,$Time,$User,$Action,$Before,$after,$result) -join "`t"
}
$rows = @("id`ttime`tuser`taction`tbefore`tafter`tresult"
    (Invoke-DemoAccountChange -Id A-01 -Time '09:00' -User U-01 -Action Onboarding -Before None)
    (Invoke-DemoAccountChange -Id A-02 -Time '09:05' -User U-02 -Action 'Permission review' -Before Admin)
    (Invoke-DemoAccountChange -Id A-03 -Time '09:10' -User U-04 -Action Offboarding -Before Standard))
Write-Fixture 'audit.tsv' ($rows -join "`n")
Write-Host 'Generated deterministic fictional TSV fixtures.'
