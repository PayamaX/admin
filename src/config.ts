export const kcClientID = "Admin";
export const apiClientID = "SWAGGER#1";

const requiredEnvNames = ["PAX_KC_URL", "PAX_KC_REALM", "PAX_API_BASE"] as const;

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
		PAX_KC_URL: source!.PAX_KC_URL!.trim(),
		PAX_KC_REALM: source!.PAX_KC_REALM!.trim(),
		PAX_API_BASE: source!.PAX_API_BASE!.trim(),
	};
}

const runtimeConfig = readRuntimeConfig();

export const kcConfig = {
	url: runtimeConfig.PAX_KC_URL,
	realm: runtimeConfig.PAX_KC_REALM,
	clientId: kcClientID,
};

export const apiConfig = {
	basePath: runtimeConfig.PAX_API_BASE,
};
