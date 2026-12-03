import { DataTable, List, TextInput } from "react-admin";
import { OriginPayamakReportsLink } from "../RankedOrigins/OriginPayamakReportsLink";

const PayamakReportOriginFilters = [<TextInput key="origin" source="origin" label="Origin" alwaysOn />];

export const PayamakReportOrigins = () => (
	<List title="Payamak Report Origins" filters={PayamakReportOriginFilters} sort={{ field: "origin", order: "ASC" }} exporter={false}>
		<DataTable bulkActionButtons={false} rowClick={false}>
			<DataTable.Col source="origin" label="Origin">
				<OriginPayamakReportsLink newTab showRankedOriginLink />
			</DataTable.Col>
			<DataTable.NumberCol source="spamCount" label="Spam" />
			<DataTable.NumberCol source="usefulCount" label="Useful" />
			<DataTable.NumberCol source="importantCount" label="Important" />
			<DataTable.NumberCol source="rankedOrigin.rank" label="Rank" disableSort />
			<DataTable.NumberCol source="rankedOrigin.position" label="Position" disableSort />
			<DataTable.Col source="rankedOrigin.comment" label="Rank comment" disableSort />
		</DataTable>
	</List>
);
