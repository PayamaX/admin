import { Box, Button, Card, CardActionArea, Skeleton, Typography } from "@mui/material";
import { Link } from "react-router-dom";
import { GetProtectedPayamakReportsStateEnum as ReportState } from "../api/gen/pro";
import { formatNumber } from "../shared/DataTable";
import { useLoad } from "../shared/loading";
import { PageHeader } from "../shared/PageHeader";
import type { Filter, ListParams, ListResult } from "../shared/useListState";
import { PayamakReportProvider } from "./PayamakReports/PayamakReportProvider";
import { RankedOriginProvider } from "./RankedOrigins/RankedOriginProvider";

type CountProps = { label: string; name: string; filter?: Filter; getList: (params: ListParams) => Promise<ListResult<unknown>> };

const firstRow = { page: 1, perPage: 1 };

const listPath = (name: string, filter: Filter) => `/${name}?${new URLSearchParams({ filter: JSON.stringify(filter) }).toString()}`;

const Count = ({ label, name, filter = {}, getList }: CountProps) => {
	const { data, failed } = useLoad(`${name} ${JSON.stringify(filter)}`, async () => (await getList({ pagination: firstRow, filter })).total);
	return (
		<Card>
			<CardActionArea component={Link} to={listPath(name, filter)} sx={{ p: 2.5 }}>
				<Typography variant="body2" color="text.secondary">
					{label}
				</Typography>
				<Typography sx={{ fontSize: "2rem", fontWeight: 700, lineHeight: 1.4 }}>{data != null ? formatNumber(data) : failed ? "–" : <Skeleton width={64} />}</Typography>
			</CardActionArea>
		</Card>
	);
};

export const Dashboard = () => {
	const { data: next } = useLoad(
		"nextPending",
		async () => (await PayamakReportProvider.getList({ pagination: firstRow, filter: { state: ReportState.Pending } })).data[0]?.globalId ?? null,
	);

	return (
		<>
			<PageHeader title="Dashboard">
				{next && (
					<Button variant="contained" component={Link} to={`/PayamakReports/${encodeURIComponent(next)}/show`}>
						Review next report
					</Button>
				)}
			</PageHeader>
			<Box sx={{ display: "grid", gap: 2, gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
				<Count label="Pending reports" name="PayamakReports" filter={{ state: ReportState.Pending }} getList={PayamakReportProvider.getList} />
				<Count label="Postponed reports" name="PayamakReports" filter={{ state: ReportState.Postponed }} getList={PayamakReportProvider.getList} />
				<Count label="Flagged reports" name="PayamakReports" filter={{ flagged: "true" }} getList={PayamakReportProvider.getList} />
				<Count label="Ranked origins" name="RankedOrigins" getList={RankedOriginProvider.getList} />
			</Box>
		</>
	);
};
