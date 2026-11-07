import { useRecordContext, DataTable, List, DeleteButton, BulkDeleteButton, EditButton, TextInput } from "react-admin";
import { Link } from "react-router-dom";
import { BulkDeleteButtonX } from '../../shared/BulkDeleteButtonX'
import { PredefinedOriginProvider } from './PredefinedOriginProvider'


const PredefinedOriginFilters = [
	<TextInput source="Origin" label="Origin" alwaysOn />,
	<TextInput source="GlobalID" label="Global ID" />
];

export const PredefinedOrigins = () => (
	<List filters={PredefinedOriginFilters}>
			<DataTable bulkActionButtons={<BulkDeleteButtonX api={PredefinedOriginProvider} />}>
			<DataTable.Col source="globalId" abbr="GID" label="Global ID" />
			<DataTable.Col source="origin" label="Origin" />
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
