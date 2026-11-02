import { useRecordContext, ExpandRowButton, Datagrid, TextField, SingleFieldList, DateField, ArrayField, ChipField, DataTable, List, DeleteButton, BulkDeleteButton, EditButton, TextInput } from "react-admin";
import { Link } from "react-router-dom";
import { BulkDeleteButtonX } from '../../shared/BulkDeleteButtonX'
import { FileProvider } from './FileProvider'

const FileFilters = [
	<TextInput source="GlobalID" label="Global ID" />,
	<TextInput source="Pattern" label="Pattern Global ID" />,
];

const FileVersionsLink = () => {
	const record = useRecordContext();

	if (!record) return null;

	return (
		<Link
			to={`/FileVersions?filter=${encodeURIComponent(
				JSON.stringify({
					fileExactValue: record.id,
				})
			)}`}
			onClick={(e) => e.stopPropagation()}
		>
			Versions
		</Link>
	);
};

export const FileList = () => (
	<List filters={FileFilters}>
			<DataTable bulkActionButtons={<BulkDeleteButtonX api={FileProvider} />}>
			<DataTable.Col source="globalID" label="Global ID" />
			<DataTable.Col source="versionGlobalID" label="Current Version" />
			<DataTable.Col source="patternKey" label="Pattern Key" />
			<DataTable.Col source="entityGlobalID" label="Entity" />
			<DataTable.Col source="ownerGlobalID" label="Owner" />
			<DataTable.Col source="uploaderID" label="Uploader" />
			<DataTable.Col>
				<DeleteButton mutationMode="pessimistic" />
			</DataTable.Col>
			<DataTable.Col label="Versions">
				<FileVersionsLink />
			</DataTable.Col>
		</DataTable>
	</List>
);
