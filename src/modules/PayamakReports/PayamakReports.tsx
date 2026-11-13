import { useRecordContext, DataTable, List, DeleteButton, BulkDeleteButton, EditButton, TextInput } from "react-admin";
import { Link } from "react-router-dom";
import { BulkDeleteButtonX } from '../../shared/BulkDeleteButtonX'
import { PayamakReportProvider } from './PayamakReportProvider'


const PayamakReportFilters = [
	<TextInput source="State" label="State" alwaysOn />,
	<TextInput source="Origin" label="Origin" alwaysOn />,
	<TextInput source="GlobalID" label="Global ID" />
];

export const PayamakReports = () => (
	<List filters={PayamakReportFilters}>
		<DataTable bulkActionButtons={<BulkDeleteButtonX api={PayamakReportProvider} />}>
			<DataTable.Col source="id" abbr="GID" label="ID" />
			<DataTable.Col source="globalId" abbr="GID" label="Global ID" />
			<DataTable.Col source="state" label="State" />
			<DataTable.Col source="origin" label="Origin" />
			<DataTable.Col source="body" label="body" />
			<DataTable.Col source="sha512" label="Sha512" />
			<DataTable.Col source="reporterUserGlobalId" label="Reporter" />
			<DataTable.Col source="reporterComment" label="Reporter Comment" />
			<DataTable.Col source="reviewerComment" label="Reviewer Comment" />
			<DataTable.Col source="flagged" label="Flagged" />
			<DataTable.Col source="detectedDiagnostics" label="Detected Diagnostics" />
			<DataTable.Col source="expectedDiagnostics" label="Expected Diagnostics" />
			<DataTable.Col source="decidedDiagnostics" label="Decided Diagnostics" />
			<DataTable.Col>
				<DeleteButton mutationMode="pessimistic" />
			</DataTable.Col>
		</DataTable>
	</List>
);
