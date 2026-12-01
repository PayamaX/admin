import { DataTable, List, DeleteButton, BulkDeleteButton, EditButton, TextInput } from "react-admin";
import { BulkDeleteButtonX } from '../../shared/BulkDeleteButtonX'
import { OriginPayamakReportsLink } from "./OriginPayamakReportsLink";
import { RankedOriginProvider } from './RankedOriginProvider'


const RankedOriginFilters = [
	<TextInput source="Origin" label="Origin" alwaysOn />,
	<TextInput source="GlobalID" label="Global ID" />
];

export const RankedOrigins = () => (
	<List filters={RankedOriginFilters}>
		<DataTable bulkActionButtons={<BulkDeleteButtonX api={RankedOriginProvider} />}>
			<DataTable.Col source="globalId" abbr="GID" label="Global ID" />
			<DataTable.Col source="origin" label="Origin">
				<OriginPayamakReportsLink />
			</DataTable.Col>
			<DataTable.Col source="rank" label="Rank" />
			<DataTable.Col source="position" label="Position" />
			<DataTable.Col>
				<EditButton />
			</DataTable.Col>
			<DataTable.Col>
				<DeleteButton mutationMode="pessimistic" />
			</DataTable.Col>
		</DataTable>
	</List>
);
