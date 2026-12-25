import Keycloak, { type KeycloakInitOptions } from "keycloak-js";
import { kcConfig } from "./config";

// Refresh this many seconds before the access token expires.
const refreshSkewSeconds = 30;

const initOptions: KeycloakInitOptions = {
	// Redirects to the Keycloak login page when there is no session.
	onLoad: "login-required",
	// The app routes with the URL hash, so Keycloak must not return its parameters there.
	responseMode: "query",
};

export const keycloakClient = new Keycloak(kcConfig);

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

/** Signs the user in. Resolves once an access token is available, or leaves for the Keycloak login page. */
export async function initAuth(): Promise<void> {
	try {
		await keycloakClient.init(initOptions);
	} catch (error) {
		const reason = error instanceof Error ? error.message : "";
		throw new Error(`Could not reach the sign-in service at ${kcConfig.url}. ${reason}`.trim());
	}
	await refreshAccessToken();
}

export function getUserName(): string {
	const name: unknown = keycloakClient.tokenParsed?.preferred_username;
	return typeof name === "string" ? name : "";
}

/** URL of the Keycloak account console, where the signed-in user can update their profile. */
export function getAccountUrl(): string {
	return keycloakClient.createAccountUrl({ redirectUri: `${window.location.origin}/` });
}

export function logout(): Promise<void> {
	return keycloakClient.logout({ redirectUri: `${window.location.origin}/` });
}
