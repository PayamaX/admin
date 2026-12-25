import { useState } from "react";
import { CssBaseline, ThemeProvider, Typography, useMediaQuery } from "@mui/material";
import { HashRouter, Route, Routes } from "react-router-dom";
import { Layout } from "./Layout";
import { Dashboard } from "./modules/Dashboard";
import { PayamakReportDetails, PayamakReportOrigins, PayamakReports } from "./modules/PayamakReports/PayamakReportPackage";
import { RankedOriginCreate, RankedOriginDetails, RankedOriginEdit, RankedOrigins } from "./modules/RankedOrigins/RankedOriginPackage";
import { LoadingProvider } from "./shared/loading";
import { NotificationProvider } from "./shared/Notifications";
import { readStorage, writeStorage } from "./shared/storage";
import { darkTheme, lightTheme } from "./theme";

const themeStorageKey = "theme";

export const App = () => {
	const prefersDark = useMediaQuery("(prefers-color-scheme: dark)", { noSsr: true });
	const [chosenTheme, setChosenTheme] = useState(() => readStorage(themeStorageKey));
	const dark = chosenTheme === "dark" || (chosenTheme !== "light" && prefersDark);

	const toggleTheme = () => {
		const next = dark ? "light" : "dark";
		writeStorage(themeStorageKey, next);
		setChosenTheme(next);
	};

	return (
		<ThemeProvider theme={dark ? darkTheme : lightTheme}>
			<CssBaseline />
			<LoadingProvider>
				<NotificationProvider>
					<HashRouter>
						<Routes>
							<Route element={<Layout dark={dark} onToggleTheme={toggleTheme} />}>
								<Route index element={<Dashboard />} />
								<Route path="RankedOrigins" element={<RankedOrigins />} />
								<Route path="RankedOrigins/create" element={<RankedOriginCreate />} />
								<Route path="RankedOrigins/:id" element={<RankedOriginEdit />} />
								<Route path="RankedOrigins/:id/show" element={<RankedOriginDetails />} />
								<Route path="PayamakReports" element={<PayamakReports />} />
								<Route path="PayamakReports/:id/show" element={<PayamakReportDetails />} />
								<Route path="PayamakReportOrigins" element={<PayamakReportOrigins />} />
								<Route path="*" element={<Typography>Page not found</Typography>} />
							</Route>
						</Routes>
					</HashRouter>
				</NotificationProvider>
			</LoadingProvider>
		</ThemeProvider>
	);
};
