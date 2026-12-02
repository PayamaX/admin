import { Link as RouterLink } from "react-router-dom";
import { useRecordContext } from "react-admin";
import { Link } from "@mui/material";

const payamakReportsByOrigin = (origin: string) => {
	const search = new URLSearchParams({
		filter: JSON.stringify({ origin, onlyFlagged: "all" }),
		displayedFilters: JSON.stringify({ origin: true, onlyFlagged: true }),
	});
	return `/PayamakReports?${search.toString()}`;
};

export const OriginPayamakReportsLink = ({ newTab = false }: { label?: string; source?: string; newTab?: boolean }) => {
	const record = useRecordContext();
	const origin = typeof record?.origin === "string" ? record.origin : "";
	if (origin === "") {
		return null;
	}

	return (
		<Link
			component={RouterLink}
			to={payamakReportsByOrigin(origin)}
			target={newTab ? "_blank" : undefined}
			rel={newTab ? "noopener noreferrer" : undefined}
			onClick={(event) => event.stopPropagation()}
			underline="hover"
		>
			{origin}
		</Link>
	);
};
