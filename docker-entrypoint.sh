#!/bin/sh
set -eu

missing=""
for name in KC_URL KC_REALM API_BASE; do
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
	printf '%s' 'window.__APP_CONFIG__={"KC_URL":"'
	json_escape "$KC_URL"
	printf '%s' '","KC_REALM":"'
	json_escape "$KC_REALM"
	printf '%s' '","API_BASE":"'
	json_escape "$API_BASE"
	printf '%s\n' '"};'
} > /usr/share/nginx/html/config.js

exec "$@"
