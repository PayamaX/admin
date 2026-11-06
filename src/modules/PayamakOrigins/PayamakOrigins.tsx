import { useRecordContext, DataTable, List, DeleteButton, BulkDeleteButton, EditButton, TextInput } from "react-admin";
import { Link } from "react-router-dom";
import { BulkDeleteButtonX } from '../../shared/BulkDeleteButtonX'
import { PayamakOriginProvider } from './PayamakOriginProvider'


const PayamakOriginFilters = [
	<TextInput source="Key" label="Key" alwaysOn />,
	<TextInput source="GlobalID" label="Global ID" />
];

const FilesLink = () => {
	const record = useRecordContext();

	if (!record) return null;

	return (
		<Link
			to={`/Files?filter=${encodeURIComponent(
				JSON.stringify({
					Pattern: record.id,
				})
			)}`}
        	onClick={(e) => e.stopPropagation()}
		>
			Files
		</Link>
	);
};

export const PayamakOrigins = () => (
	<List filters={PayamakOriginFilters}>
			<DataTable bulkActionButtons={<BulkDeleteButtonX api={PayamakOriginProvider} />}>
			<DataTable.Col source="globalID" abbr="GID" label="Global ID" />
			<DataTable.Col source="downloadMode" label="Download Mode" />
			<DataTable.Col source="key" />
			<DataTable.Col source="extensions" label="Extensions" />
			<DataTable.Col>
				<EditButton />
			</DataTable.Col>
			<DataTable.Col>
				<DeleteButton mutationMode="pessimistic" />
			</DataTable.Col>
			<DataTable.Col label="Files">
				<FilesLink />
			</DataTable.Col>
		</DataTable>
	</List>
);
