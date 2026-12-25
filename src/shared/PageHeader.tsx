import { useEffect, type ReactNode } from "react";
import { Box, CircularProgress, IconButton, Stack, Tooltip, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import RefreshIcon from "@mui/icons-material/Refresh";
import { Link } from "react-router-dom";
import { useIsLoading, useRefresh } from "./loading";

export const PageHeader = ({ title, detail, backTo, children }: { title: string; detail?: ReactNode; backTo?: string; children?: ReactNode }) => {
	const refresh = useRefresh();
	const loading = useIsLoading();

	useEffect(() => {
		document.title = `${title} · PayamaX Admin`;
	}, [title]);

	return (
		<Stack direction="row" sx={{ alignItems: "center", flexWrap: "wrap", gap: 1, mb: 2.5 }}>
			{backTo && (
				<Tooltip title="Back to the list">
					<IconButton component={Link} to={backTo} aria-label="Back to the list" edge="start">
						<ArrowBackIcon />
					</IconButton>
				</Tooltip>
			)}
			<Box sx={{ minWidth: 0, mr: "auto" }}>
				<Typography variant="h1">{title}</Typography>
				{detail != null && (
					<Typography variant="body2" color="text.secondary" component="div" sx={{ overflowWrap: "anywhere" }}>
						{detail}
					</Typography>
				)}
			</Box>
			<Stack direction="row" sx={{ alignItems: "center", gap: 1 }}>
				{children}
				<Tooltip title="Refresh">
					<IconButton aria-label="Refresh" onClick={refresh}>
						{loading ? <CircularProgress color="inherit" size={24} /> : <RefreshIcon />}
					</IconButton>
				</Tooltip>
			</Stack>
		</Stack>
	);
};
