import Keycloak, { KeycloakConfig, KeycloakTokenParsed, KeycloakInitOptions } from "keycloak-js";
import { keycloakAuthProvider } from "ra-keycloak";
import type { AuthProvider } from "react-admin";
import { kcConfig } from "./config";

const config: KeycloakConfig = kcConfig;

// Refresh this many seconds before the access token expires.
const refreshSkewSeconds = 30;

// here you can set options for the keycloak client
const initOptions: KeycloakInitOptions = {
	// Optional: makes Keycloak check that a user session already exists when it initializes
	// and immediately consider the user as authenticated if one exists.
	onLoad: "login-required",
	// Optional: makes Keycloak check that a user session already exists when it initializes and redirect them to the Keycloak login page if not.
	// It's not necessary with react-admin as it already has a process for that (authProvider.checkAuth)
	// onLoad: 'login-required',
	// Required when using react-router HashRouter (or createHashRouter)
	// responseMode: 'query'
};
// here you can implement the permission mapping logic for react-admin
const getPermissions = (decoded: KeycloakTokenParsed) => {
	const roles = decoded?.realm_access?.roles;
	if (!roles) {
		return false;
	}
	if (roles.includes("admin")) return "admin";
	if (roles.includes("user")) return "user";
	return false;
};

export const keycloakClient = new Keycloak(config);

let refreshTimer: number | undefined;

function clearRefreshTimer() {
	if (refreshTimer !== undefined) {
		window.clearTimeout(refreshTimer);
		refreshTimer = undefined;
	}
}

function scheduleTokenRefresh() {
	clearRefreshTimer();

	const expiresAt = keycloakClient.tokenParsed?.exp;
	if (expiresAt == null) {
		return;
	}

	const skew = keycloakClient.timeSkew ?? 0;
	const refreshInMs = (expiresAt + skew) * 1000 - Date.now() - refreshSkewSeconds * 1000;
	if (refreshInMs <= 0) {
		return;
	}

	refreshTimer = window.setTimeout(() => {
		void refreshAccessToken().catch(() => undefined);
	}, refreshInMs);
}

/**
 * Renews the access token when it is within `minValidity` seconds of expiry.
 * Pass `-1` to force a refresh against the Keycloak token endpoint.
 * A failed refresh redirects to the Keycloak login page when a session is still present.
 */
export async function refreshAccessToken(minValidity = refreshSkewSeconds): Promise<void> {
	if (!keycloakClient.authenticated || !keycloakClient.token) {
		throw new Error("Failed to obtain access token.");
	}

	let needsRefresh = minValidity === -1;
	if (!needsRefresh) {
		try {
			needsRefresh = keycloakClient.isTokenExpired(minValidity);
		} catch (error) {
			clearRefreshTimer();
			if (keycloakClient.authenticated) {
				void keycloakClient.login();
			}
			throw error instanceof Error ? error : new Error("Failed to refresh access token.");
		}
	}

	if (!needsRefresh) {
		scheduleTokenRefresh();
		return;
	}

	try {
		await keycloakClient.updateToken(minValidity);
	} catch (error) {
		clearRefreshTimer();
		if (keycloakClient.authenticated) {
			void keycloakClient.login();
		}
		throw error instanceof Error ? error : new Error("Failed to refresh access token.");
	}

	if (!keycloakClient.token) {
		throw new Error("Failed to obtain access token.");
	}

	scheduleTokenRefresh();
}

keycloakClient.onTokenExpired = () => {
	// Defer so a refresh that finishes inside Keycloak's token update cannot re-enter it.
	window.setTimeout(() => {
		void refreshAccessToken().catch(() => undefined);
	}, 0);
};

keycloakClient.onAuthRefreshSuccess = () => {
	scheduleTokenRefresh();
};

const keycloakProvider = keycloakAuthProvider(keycloakClient, {
	initOptions,
	onPermissions: getPermissions,
});

export const authProvider: AuthProvider = {
	...keycloakProvider,
	async checkAuth(params) {
		await keycloakProvider.checkAuth(params);
		await refreshAccessToken();
	},
	async checkError(error) {
		const status = readHttpStatus(error);
		if (status === 401) {
			await refreshAccessToken(-1);
			return;
		}
		return keycloakProvider.checkError(error);
	},
};

function readHttpStatus(error: unknown): number | undefined {
	if (typeof error !== "object" || error == null) {
		return undefined;
	}

	if ("status" in error && typeof error.status === "number") {
		return error.status;
	}

	if ("response" in error && typeof error.response === "object" && error.response != null && "status" in error.response && typeof error.response.status === "number") {
		return error.response.status;
	}

	return undefined;
}
