$catTag = & (Join-Path (Join-Path (Split-Path -Parent $PSScriptRoot) "scripts") "tag.ps1") -Repo $PSScriptRoot
$savedPaxTag = $env:PAX_TAG
$env:PAX_TAG = $catTag

$env:PAX_TAG

try {
	Push-Location $PSScriptRoot
	try {
		docker compose -f compose.yml down -v
		docker volume rm cat__amn__pg__vl
		docker volume rm cat__amn__sw__vl
		docker volume rm cat__amn__ltse__keys__vl
		docker volume rm cat__amn__ltse__libs__vl
	}
	finally {
		Pop-Location
	}
}
finally {
	$env:PAX_TAG = $savedPaxTag
}
