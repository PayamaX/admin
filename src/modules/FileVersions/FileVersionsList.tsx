import { DataTable, List, DeleteButton, BulkDeleteButton, FunctionField, TextInput } from "react-admin";
import { Link } from 'react-router-dom';
import { BulkDeleteButtonX } from '../../shared/BulkDeleteButtonX'
import { FileVersionProvider } from './FileVersionProvider'
import { FileVersionProtectedApi } from "../../api/gen/pro";
import { remoteConnectionConfig } from './../../RemoteConnectionConfig'

const api = new FileVersionProtectedApi(remoteConnectionConfig);

const FileVersionFilters = [
	<TextInput source="GlobalID" label="Global ID" />,
	<TextInput source="fileExactValue" label="File Global ID" />,
];

const DownloadField = () => (
    <FunctionField
        render={(record) => (
            <a
                href="#"
                onClick={async (e) => {
                    e.preventDefault();

                    const response =
                        await api.v1ProtectedFileVersionsGlobalIdSignedUrlGet({
                            globalId: record.id,
                        });

                    window.open(response, "_blank");
                }}
            >
                Download
            </a>
        )}
    />
);

export const FileVersionList = () => (
	<List filters={FileVersionFilters}>
		<DataTable bulkActionButtons={<BulkDeleteButtonX api={FileVersionProvider} />}>
			<DataTable.Col source="globalID" label="Global ID" />
			<DataTable.Col source="extension" label="Extension" />
			<DataTable.Col source="mimeType" label="MimeType" />
			<DataTable.NumberCol source="bytesCount" label="Bytes Count" />
			<DataTable.Col source="fileGlobalID" label="File Global ID" />
			<DataTable.Col label="Version" field={DownloadField} />
		</DataTable>
	</List>
);