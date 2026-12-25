import { alpha, createTheme, type Theme } from "@mui/material";

// The colours come from the PayamaX website, including one fixed colour per message category.
const tokens = {
	light: { primary: "#0068d9", ground: "#f4f7fc", surface: "#ffffff", ink: "#16181d", muted: "#5b6270", line: "#e1e5ed" },
	dark: { primary: "#58a6ff", ground: "#0d1117", surface: "#151b23", ink: "#e6e9ef", muted: "#98a1b0", line: "#2a323d" },
};

const buildTheme = (mode: "light" | "dark"): Theme => {
	const color = tokens[mode];
	return createTheme({
		palette: {
			mode,
			primary: { main: color.primary },
			error: { main: mode === "light" ? "#d93025" : "#ff7b72" },
			background: { default: color.ground, paper: color.surface },
			text: { primary: color.ink, secondary: color.muted },
			divider: color.line,
		},
		shape: { borderRadius: 8 },
		typography: {
			fontFamily: "Vazirmatn, Tahoma, sans-serif",
			h1: { fontSize: "1.5rem", fontWeight: 700, lineHeight: 1.3 },
			h2: { fontSize: "1rem", fontWeight: 700, lineHeight: 1.4 },
			button: { textTransform: "none", fontWeight: 600 },
		},
		components: {
			MuiButton: { defaultProps: { disableElevation: true } },
			MuiCard: { defaultProps: { variant: "outlined" } },
			// MUI lightens raised surfaces in dark mode. The borders already separate them here.
			MuiPaper: { styleOverrides: { root: { backgroundImage: "none" } } },
			MuiTextField: { defaultProps: { size: "small", fullWidth: true } },
			MuiFormControl: { defaultProps: { size: "small" } },
			MuiTableCell: {
				styleOverrides: {
					root: { borderColor: color.line, "&.MuiTableCell-paddingCheckbox": { padding: "0 4px 0 12px" } },
					head: { color: color.muted, fontSize: "0.8125rem", fontWeight: 600, whiteSpace: "nowrap", backgroundColor: alpha(color.ground, 0.6) },
				},
			},
			MuiTooltip: { defaultProps: { arrow: true } },
		},
	});
};

export const lightTheme = buildTheme("light");
export const darkTheme = buildTheme("dark");

const categoryColors: Record<string, { light: string; dark: string }> = {
	Important: { light: "#6b4fbb", dark: "#b9a2f5" },
	Useful: { light: "#17803b", dark: "#56d37c" },
	Spam: { light: "#d93025", dark: "#ff7b72" },
	Unknown: { light: "#a85800", dark: "#f5a64a" },
	PENDING: { light: "#a85800", dark: "#f5a64a" },
	REVIEWED: { light: "#17803b", dark: "#56d37c" },
	POSTPONED: { light: "#5b6270", dark: "#98a1b0" },
};

export const categoryColor = (theme: Theme, category: string) => categoryColors[category]?.[theme.palette.mode] ?? theme.palette.text.secondary;
