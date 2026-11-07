import { Configuration } from "./api/gen/pro";
import { keycloakClient } from "./AuthProvider";
import { apiClientID, apiConfig } from "./config";

export const remoteConnectionConfig = new Configuration({
	basePath: apiConfig.basePath,
	accessToken: async () => {
		if (keycloakClient.isTokenExpired(30)) {
			await keycloakClient.updateToken(30);
		}

		return `Bearer ${keycloakClient.token}`;
	},
	headers: {
		"X-FB-CLIENT": apiClientID,
	},
});