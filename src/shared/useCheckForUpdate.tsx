import { useEffect } from "react";
import { Button } from "@mui/material";
import { useNotify } from "./Notifications";

const checkIntervalMs = 60 * 60 * 1000;

const fetchPage = async () => {
	try {
		const response = await fetch(window.location.href);
		return response.ok ? await response.text() : null;
	} catch {
		return null;
	}
};

/** Offers a reload when a new version has been deployed. Compares the HTML page once an hour, in production only. */
export const useCheckForUpdate = () => {
	const notify = useNotify();

	useEffect(() => {
		if (!import.meta.env.PROD) {
			return;
		}

		let known: string | null = null;
		const check = async () => {
			const page = await fetchPage();
			if (page == null) {
				return;
			}
			if (known != null && known !== page) {
				notify("A new version of the application is available.", {
					persistent: true,
					action: (
						<Button color="inherit" size="small" onClick={() => window.location.reload()}>
							Refresh
						</Button>
					),
				});
			}
			known = page;
		};

		void check();
		const timer = window.setInterval(() => void check(), checkIntervalMs);
		return () => window.clearInterval(timer);
	}, [notify]);
};
