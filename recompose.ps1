$ErrorActionPreference = "Stop"

$scripts = Join-Path (Split-Path -Parent $PSScriptRoot) "scripts"
$null = @( & (Join-Path $scripts "env.ps1") -Repo $PSScriptRoot )
$null = @( & (Join-Path $scripts "secrets.ps1") -Repo $PSScriptRoot )
$paxTag = & (Join-Path $scripts "tag.ps1") -Repo $PSScriptRoot
$savedPaxTag = $env:PAX_TAG
$env:PAX_TAG = $paxTag

Write-Host $env:PAX_TAG

try {
	Push-Location $PSScriptRoot
	try {
		# pax_amn is built from this repository; the other images are pulled.
		docker compose -f compose.yml up -d --build --remove-orphans
		if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
	}
	finally {
		Pop-Location
	}
}
finally {
	$env:PAX_TAG = $savedPaxTag
}
