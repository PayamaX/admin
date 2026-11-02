import Keycloak, { KeycloakConfig, KeycloakTokenParsed, KeycloakInitOptions } from "keycloak-js";
import { keycloakAuthProvider, httpClient, LoginPage } from "ra-keycloak";
import { kcConfig } from "./config";

const config: KeycloakConfig = kcConfig;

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
export const authProvider = keycloakAuthProvider(keycloakClient, {
	initOptions,
	onPermissions: getPermissions,
});
