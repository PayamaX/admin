#!/bin/sh
set -eu

missing=""
for name in PAX_AUTH_REALM_URL PAX_API_URL; do
	eval "value=\${$name-}"
	if [ -z "$value" ]; then
		missing="$missing $name"
	fi
done

if [ -n "$missing" ]; then
	echo "Missing required environment variables:${missing}. Refusing to start." >&2
	exit 1
fi

json_escape() {
	printf '%s' "$1" | awk 'BEGIN { ORS = "" }
	{
		gsub(/\\/, "\\\\")
		gsub(/"/, "\\\"")
		gsub(/\r/, "\\r")
		gsub(/\t/, "\\t")
		if (NR > 1) printf "\\n"
		printf "%s", $0
	}'
}

{
	printf '%s' 'window.__APP_CONFIG__={"PAX_AUTH_REALM_URL":"'
	json_escape "$PAX_AUTH_REALM_URL"
	printf '%s' '","PAX_API_URL":"'
	json_escape "$PAX_API_URL"
	printf '%s\n' '"};'
} > /usr/share/nginx/html/config.js

exec "$@"
