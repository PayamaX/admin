$ErrorActionPreference = "Stop"

$amnRoot = $PSScriptRoot
$parentRoot = Split-Path -Parent $amnRoot
$svcRoot = Join-Path $parentRoot "svc-pax"
$pwaRoot = Join-Path $parentRoot "pwa-pax"

# Build ghcr.io/careerapplicationtracker/amn-local:<tag>.
Push-Location $amnRoot
try {
	& (Join-Path $amnRoot "docker.ps1")
	if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
finally {
	Pop-Location
}

# svc-pax's pax_amn builds on the local image (PAX_IMAGES_SUFFIX=local).
Push-Location $svcRoot
try {
	& (Join-Path $svcRoot "recompose.ps1") -c pax_amn
	if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
finally {
	Pop-Location
}

Push-Location $pwaRoot
try {
	& (Join-Path $pwaRoot "recompose.ps1")
	if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
finally {
	Pop-Location
}
