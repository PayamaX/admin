import { loadEnv, type Connect, type Plugin } from "vite";

const requiredEnvNames = ["PAX_KC_URL", "PAX_KC_REALM", "PAX_API_BASE"] as const;

function requireEnv(mode: string, root: string) {
	const env = loadEnv(mode, root, "");
	const missing = requiredEnvNames.filter((name) => !env[name]?.trim());
	if (missing.length > 0) {
		throw new Error(
			`Missing required environment variables: ${missing.join(", ")}. Refusing to start.`,
		);
	}

	return {
		PAX_KC_URL: env.PAX_KC_URL.trim(),
		PAX_KC_REALM: env.PAX_KC_REALM.trim(),
		PAX_API_BASE: env.PAX_API_BASE.trim(),
	};
}

function serveConfig(middlewares: Connect.Server, configJs: string) {
	middlewares.use((req, res, next) => {
		const path = req.url?.split("?")[0];
		if (path !== "/config.js") {
			next();
			return;
		}

		res.setHeader("Content-Type", "application/javascript");
		res.setHeader("Cache-Control", "no-store");
		res.end(configJs);
	});
}

export function runtimeConfigPlugin(): Plugin {
	let configJs = "";

	return {
		name: "runtime-config",
		transformIndexHtml: {
			order: "post",
			handler() {
				return [
					{
						tag: "script",
						attrs: { src: "/config.js" },
						injectTo: "head-prepend",
					},
				];
			},
		},
		config(_config, env) {
			if (env.command !== "serve") {
				return;
			}

			configJs = `window.__APP_CONFIG__=${JSON.stringify(requireEnv(env.mode, process.cwd()))};`;
		},
		configureServer(server) {
			serveConfig(server.middlewares, configJs);
		},
		configurePreviewServer(server) {
			serveConfig(server.middlewares, configJs);
		},
	};
}
