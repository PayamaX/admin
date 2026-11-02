$envFile = Join-Path $PSScriptRoot "docker.tag"
$tagLine = Get-Content $envFile | Where-Object { $_ -match '^\s*TAG\s*=' } | Select-Object -First 1
$tag = if ($tagLine) { ($tagLine -replace '^\s*TAG\s*=\s*', '').Trim().Trim('"').Trim("'") } else { "" }

if ([string]::IsNullOrWhiteSpace($tag)) {
    throw "TAG is not set in docker.tag"
}

docker build -t "ghcr.io/payamax/admin-local:$tag" .
