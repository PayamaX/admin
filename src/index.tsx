import React from "react";
import ReactDOM from "react-dom/client";

const rootElement = document.getElementById("root")!;

import("./config")
	.then(() => import("./App"))
	.then(({ App }) => {
		ReactDOM.createRoot(rootElement).render(<App />);
	})
	.catch((error: unknown) => {
		const message = error instanceof Error ? error.message : "Failed to start.";
		rootElement.replaceChildren();
		const paragraph = document.createElement("p");
		paragraph.textContent = message;
		rootElement.append(paragraph);
	});
