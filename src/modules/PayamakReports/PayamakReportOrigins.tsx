import type { PayamakReportOriginProtectedPortable } from "../../api/gen/pro";
import { formatNumber, type Column } from "../../shared/DataTable";
import { DateTime } from "../../shared/DateTime";
import { TextFilter } from "../../shared/Filters";
import { ListPage } from "../../shared/ListPage";
import { OriginPayamakReportsLink } from "../RankedOrigins/OriginPayamakReportsLink";
import { PayamakReportOriginProvider } from "./PayamakReportOriginProvider";

const columns: Column<PayamakReportOriginProtectedPortable>[] = [
	{ key: "origin", label: "Origin", sortBy: "origin", render: (record) => <OriginPayamakReportsLink origin={record.origin} newTab showRankedOriginLink /> },
	{ key: "spamCount", label: "Spam", sortBy: "spamCount", numeric: true, render: (record) => formatNumber(record.spamCount) },
	{ key: "usefulCount", label: "Useful", sortBy: "usefulCount", numeric: true, render: (record) => formatNumber(record.usefulCount) },
	{ key: "importantCount", label: "Important", sortBy: "importantCount", numeric: true, render: (record) => formatNumber(record.importantCount) },
	{ key: "rank", label: "Rank", numeric: true, render: (record) => formatNumber(record.rankedOrigin?.rank) },
	{ key: "position", label: "Position", numeric: true, render: (record) => formatNumber(record.rankedOrigin?.position) },
	{ key: "comment", label: "Rank comment", render: (record) => record.rankedOrigin?.comment },
	{ key: "rankUpdated", label: "Rank updated", render: (record) => <DateTime value={record.rankedOrigin?.updated} /> },
];

export const PayamakReportOrigins = () => (
	<ListPage
		name="PayamakReportOrigins"
		title="Payamak Report Origins"
		columns={columns}
		getId={(record) => record.origin ?? ""}
		getList={PayamakReportOriginProvider.getList}
		defaultSort={{ field: "origin", order: "ASC" }}
		filters={({ values, set }) => <TextFilter label="Origin" value={values.origin ?? ""} onChange={(value) => set("origin", value)} />}
	/>
);
