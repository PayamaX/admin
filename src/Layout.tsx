import { useState, type MouseEvent, type ReactNode } from "react";
import {
	alpha,
	Avatar,
	Box,
	Divider,
	Drawer,
	IconButton,
	List,
	ListItemButton,
	ListItemIcon,
	ListItemText,
	Menu,
	MenuItem,
	Stack,
	Tooltip,
	Typography,
	useMediaQuery,
	type Theme,
} from "@mui/material";
import DarkModeIcon from "@mui/icons-material/DarkModeOutlined";
import DashboardIcon from "@mui/icons-material/SpaceDashboardOutlined";
import LightModeIcon from "@mui/icons-material/LightModeOutlined";
import AccountIcon from "@mui/icons-material/ManageAccountsOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import MenuIcon from "@mui/icons-material/Menu";
import RankedOriginIcon from "@mui/icons-material/MilitaryTechOutlined";
import ReportIcon from "@mui/icons-material/SmsOutlined";
import ReportOriginIcon from "@mui/icons-material/ContactPhoneOutlined";
import { Link, Outlet, useLocation } from "react-router-dom";
import { getAccountUrl, getUserName, logout } from "./auth";
import { clearSelection } from "./shared/selections";
import { readStorage, writeStorage } from "./shared/storage";
import { useCheckForUpdate } from "./shared/useCheckForUpdate";

const sidebarStorageKey = "sidebar.open";

const menuItems: { path: string; label: string; icon: ReactNode }[] = [
	{ path: "/", label: "Dashboard", icon: <DashboardIcon /> },
	{ path: "/PayamakReports", label: "Payamak Reports", icon: <ReportIcon /> },
	{ path: "/PayamakReportOrigins", label: "Report Origins", icon: <ReportOriginIcon /> },
	{ path: "/RankedOrigins", label: "Ranked Origins", icon: <RankedOriginIcon /> },
];

const Brand = () => (
	<Stack direction="row" spacing={1.25} sx={{ alignItems: "center", minWidth: 0 }}>
		<Box component="img" src="./icon.png" alt="" sx={{ width: 32, height: 32, borderRadius: 1 }} />
		<Typography noWrap sx={{ fontWeight: 700 }}>
			PayamaX Admin
		</Typography>
	</Stack>
);

const itemSx = (theme: Theme) => ({
	minHeight: 44,
	mb: 0.5,
	px: 1.5,
	borderRadius: 1,
	color: "text.secondary",
	"&.Mui-selected": { color: "primary.main", bgcolor: alpha(theme.palette.primary.main, 0.1), "& .MuiListItemText-primary": { fontWeight: 600 } },
});

const Navigation = ({ expanded, onNavigate }: { expanded: boolean; onNavigate?: () => void }) => {
	const { pathname } = useLocation();
	const openPage = (event: MouseEvent, path: string) => {
		// A click that opens a new tab or window leaves this one as it is.
		if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
			return;
		}
		clearSelection(path.slice(1));
		onNavigate?.();
	};
	return (
		<List component="nav" aria-label="Main" sx={{ px: 1.25, py: 0 }}>
			{menuItems.map(({ path, label, icon }) => {
				const selected = path === "/" ? pathname === "/" : pathname === path || pathname.startsWith(`${path}/`);
				return (
					<Tooltip key={path} title={expanded ? "" : label} placement="right">
						<ListItemButton
							component={Link}
							to={path}
							aria-label={label}
							aria-current={selected ? "page" : undefined}
							selected={selected}
							onClick={(event: MouseEvent) => openPage(event, path)}
							sx={itemSx}
						>
							<ListItemIcon sx={{ minWidth: expanded ? 36 : 0, color: "inherit" }}>{icon}</ListItemIcon>
							{expanded && <ListItemText primary={label} slotProps={{ primary: { noWrap: true, variant: "body2" } }} />}
						</ListItemButton>
					</Tooltip>
				);
			})}
		</List>
	);
};

const UserMenu = ({ expanded, dark, onToggleTheme }: { expanded: boolean; dark: boolean; onToggleTheme: () => void }) => {
	const [anchor, setAnchor] = useState<HTMLElement | null>(null);
	const name = getUserName() || "Profile";
	return (
		<Box sx={{ mt: "auto", p: 1.25 }}>
			<Divider sx={{ mb: 1.25 }} />
			<Tooltip title={expanded ? "" : name} placement="right">
				<ListItemButton aria-label={`Account: ${name}`} aria-haspopup="menu" onClick={(event) => setAnchor(event.currentTarget)} sx={{ borderRadius: 1, px: 0.75, gap: 1.25 }}>
					<Avatar sx={{ width: 32, height: 32, fontSize: "0.875rem", fontWeight: 700, bgcolor: "primary.main", color: "primary.contrastText" }}>{name.charAt(0).toUpperCase()}</Avatar>
					{expanded && (
						<Typography variant="body2" noWrap>
							{name}
						</Typography>
					)}
				</ListItemButton>
			</Tooltip>
			<Menu anchorEl={anchor} open={anchor != null} onClose={() => setAnchor(null)} anchorOrigin={{ vertical: "top", horizontal: "left" }} transformOrigin={{ vertical: "bottom", horizontal: "left" }}>
				<MenuItem component="a" href={getAccountUrl()} target="_blank" rel="noopener" onClick={() => setAnchor(null)}>
					<ListItemIcon>
						<AccountIcon fontSize="small" />
					</ListItemIcon>
					Edit profile
				</MenuItem>
				<MenuItem
					onClick={() => {
						setAnchor(null);
						onToggleTheme();
					}}
				>
					<ListItemIcon>{dark ? <LightModeIcon fontSize="small" /> : <DarkModeIcon fontSize="small" />}</ListItemIcon>
					{dark ? "Light mode" : "Dark mode"}
				</MenuItem>
				<MenuItem onClick={() => void logout()}>
					<ListItemIcon>
						<LogoutIcon fontSize="small" />
					</ListItemIcon>
					Logout
				</MenuItem>
			</Menu>
		</Box>
	);
};

export const Layout = ({ dark, onToggleTheme }: { dark: boolean; onToggleTheme: () => void }) => {
	useCheckForUpdate();
	const isSmall = useMediaQuery((theme: Theme) => theme.breakpoints.down("md"), { noSsr: true });
	const [sidebarOpen, setSidebarOpen] = useState(() => readStorage(sidebarStorageKey) !== false);
	const [drawerOpen, setDrawerOpen] = useState(false);
	const expanded = isSmall || sidebarOpen;
	const width = expanded ? 240 : 68;

	const toggleMenu = () => {
		if (isSmall) {
			setDrawerOpen((open) => !open);
			return;
		}
		writeStorage(sidebarStorageKey, !sidebarOpen);
		setSidebarOpen(!sidebarOpen);
	};

	const menuButton = (
		<IconButton aria-label="Toggle menu" aria-expanded={isSmall ? drawerOpen : sidebarOpen} onClick={toggleMenu} size="small">
			<MenuIcon />
		</IconButton>
	);

	return (
		<Box sx={{ display: "flex", flexDirection: { xs: "column", md: "row" }, minHeight: "100vh" }}>
			{isSmall && (
				<Stack component="header" direction="row" spacing={1.5} sx={{ alignItems: "center", px: 2, height: 56, bgcolor: "background.paper", borderBottom: 1, borderColor: "divider" }}>
					{menuButton}
					<Brand />
				</Stack>
			)}
			<Drawer
				variant={isSmall ? "temporary" : "permanent"}
				open={!isSmall || drawerOpen}
				onClose={() => setDrawerOpen(false)}
				sx={{ width: isSmall ? undefined : width, flexShrink: 0 }}
				slotProps={{ paper: { sx: { width, overflowX: "hidden", borderColor: "divider" } } }}
			>
				<Stack direction="row" sx={{ alignItems: "center", justifyContent: expanded ? "space-between" : "center", height: 64, px: 2, mb: 1, flexShrink: 0 }}>
					{expanded && <Brand />}
					{!isSmall && menuButton}
				</Stack>
				<Navigation expanded={expanded} onNavigate={() => setDrawerOpen(false)} />
				<UserMenu expanded={expanded} dark={dark} onToggleTheme={onToggleTheme} />
			</Drawer>
			<Box component="main" sx={{ flex: 1, minWidth: 0, p: { xs: 2, md: 3 } }}>
				<Box sx={{ maxWidth: 1600, mx: "auto" }}>
					<Outlet />
				</Box>
			</Box>
		</Box>
	);
};
