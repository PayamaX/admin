import React from "react";
import ReactDOM from "react-dom/client";

const rootElement = document.getElementById("root")!;

import("./config")
	.then(() => import("./auth"))
	.then(({ initAuth }) => initAuth())
	.then(() => import("./App"))
	.then(({ App }) => {
		ReactDOM.createRoot(rootElement).render(<App />);
	})
	.catch((error: unknown) => {
		const message = error instanceof Error ? error.message : "Failed to start.";
		const splash = document.createElement("div");
		splash.className = "splash";
		splash.setAttribute("role", "alert");
		const paragraph = document.createElement("p");
		paragraph.textContent = message;
		const retry = document.createElement("button");
		retry.textContent = "Try again";
		retry.onclick = () => window.location.reload();
		splash.append(paragraph, retry);
		rootElement.replaceChildren(splash);
	});
