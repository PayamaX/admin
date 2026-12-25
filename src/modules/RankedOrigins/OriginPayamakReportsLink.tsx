import { Link as RouterLink } from "react-router-dom";
import { Link, Stack } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

const listByOrigin = (resource: string, filter: Record<string, string>) => `/${resource}?${new URLSearchParams({ filter: JSON.stringify(filter) }).toString()}`;

export const OriginPayamakReportsLink = ({ origin, newTab = false, showRankedOriginLink = false }: { origin?: string; newTab?: boolean; showRankedOriginLink?: boolean }) => {
	if (!origin) {
		return null;
	}

	return (
		<Stack direction="row" spacing={0.5} alignItems="center" onClick={(event) => event.stopPropagation()}>
			<Link
				component={RouterLink}
				to={listByOrigin("PayamakReports", { origin })}
				target={newTab ? "_blank" : undefined}
				rel={newTab ? "noopener noreferrer" : undefined}
				underline="hover"
			>
				{origin}
			</Link>
			{showRankedOriginLink && (
				<Link
					component={RouterLink}
					to={listByOrigin("RankedOrigins", { Origin: origin })}
					target="_blank"
					rel="noopener noreferrer"
					aria-label="Open ranked origins for this origin"
					title="Ranked origins"
					sx={{ display: "inline-flex" }}
				>
					<OpenInNewIcon fontSize="small" />
				</Link>
			)}
		</Stack>
	);
};
