import { Link as RouterLink } from "react-router-dom";
import { useRecordContext } from "react-admin";
import { Link, Stack } from "@mui/material";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

const listByOrigin = (resource: string, filter: Record<string, string>) => {
	const search = new URLSearchParams({
		filter: JSON.stringify(filter),
		displayedFilters: JSON.stringify(Object.fromEntries(Object.keys(filter).map((key) => [key, true]))),
	});
	return `/${resource}?${search.toString()}`;
};

export const OriginPayamakReportsLink = ({ newTab = false, showRankedOriginLink = false }: { label?: string; source?: string; newTab?: boolean; showRankedOriginLink?: boolean }) => {
	const record = useRecordContext();
	const origin = typeof record?.origin === "string" ? record.origin : "";
	if (origin === "") {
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
