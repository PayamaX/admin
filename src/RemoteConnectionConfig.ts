import { Configuration, type Middleware } from "./api/gen/pro";
import { keycloakClient, refreshAccessToken } from "./AuthProvider";
import { apiClientID, apiConfig } from "./config";

type RetryableInit = RequestInit & { tokenRefreshAttempted?: boolean };

const refreshOnUnauthorized: Middleware = {
	post: async ({ fetch, url, init, response }) => {
		const request = init as RetryableInit;
		if (response.status !== 401 || request.tokenRefreshAttempted) {
			return response;
		}

		await refreshAccessToken(-1);

		const headers = new Headers(init.headers);
		if (keycloakClient.token) {
			headers.set("Authorization", `Bearer ${keycloakClient.token}`);
		}

		const retry: RetryableInit = {
			...init,
			headers,
			tokenRefreshAttempted: true,
		};
		return fetch(url, retry);
	},
};

export const remoteConnectionConfig = new Configuration({
	basePath: apiConfig.basePath,
	middleware: [refreshOnUnauthorized],
	accessToken: async () => {
		await refreshAccessToken();
		return `Bearer ${keycloakClient.token}`;
	},
	headers: {
		"X-FB-CLIENT": apiClientID,
	},
});
