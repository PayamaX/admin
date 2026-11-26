export const kcClientID = "Admin";
export const apiClientID = "SWAGGER#1";

const requiredEnvNames = ["PAX_AUTH_REALM_URL", "PAX_API_URL"] as const;

type RequiredEnvName = (typeof requiredEnvNames)[number];
type RuntimeConfig = Record<RequiredEnvName, string>;

declare global {
	interface Window {
		__APP_CONFIG__?: Partial<RuntimeConfig>;
	}
}

function readRuntimeConfig(): RuntimeConfig {
	const source = window.__APP_CONFIG__;
	const missing = requiredEnvNames.filter((name) => !source?.[name]?.trim());
	if (missing.length > 0) {
		throw new Error(
			`Missing required environment variables: ${missing.join(", ")}. Refusing to start.`,
		);
	}

	return {
		PAX_AUTH_REALM_URL: source!.PAX_AUTH_REALM_URL!.trim(),
		PAX_API_URL: source!.PAX_API_URL!.trim(),
	};
}

function keycloakFromRealmUrl(realmUrl: string): { url: string; realm: string } {
	let parsed: URL;
	try {
		parsed = new URL(realmUrl);
	} catch {
		throw new Error(`PAX_AUTH_REALM_URL is not a valid URL: ${realmUrl}. Refusing to start.`);
	}

	const path = parsed.pathname.replace(/\/+$/, "");
	const match = path.match(/^(.*)\/realms\/([^/]+)$/);
	if (!match?.[2]) {
		throw new Error(
			`PAX_AUTH_REALM_URL must be a Keycloak realm URL ({base}/realms/{realm}): ${realmUrl}. Refusing to start.`,
		);
	}

	return {
		url: `${parsed.origin}${match[1]}`,
		realm: decodeURIComponent(match[2]),
	};
}

const runtimeConfig = readRuntimeConfig();
const keycloakServer = keycloakFromRealmUrl(runtimeConfig.PAX_AUTH_REALM_URL);

export const kcConfig = {
	url: keycloakServer.url,
	realm: keycloakServer.realm,
	clientId: kcClientID,
};

export const apiConfig = {
	basePath: runtimeConfig.PAX_API_URL,
};
