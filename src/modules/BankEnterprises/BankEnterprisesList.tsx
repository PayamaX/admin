import { Button, useRecordContext, DataTable, List, DeleteButton, FunctionField, EditButton, TextInput, useRedirect } from "react-admin";
import { BulkDeleteButtonX } from '../../shared/BulkDeleteButtonX'
import { BankEnterpriseProvider } from './BankEnterpriseProvider'
import { FileVersionApi } from '../FileVersions/FileVersionProvider'
import UploadIcon from "@mui/icons-material/Upload";
import { IconButton, Tooltip } from "@mui/material";
import { apiClientID } from './../../config'
import { remoteConnectionConfig } from './../../RemoteConnectionConfig'


const BankEnterpriseFilters = [
	<TextInput source="GlobalID" label="Global ID" />,
	<TextInput source="Name" label="Name" />,
	<TextInput source="BIC" label="BIC" />,
];
const DownloadField = () => (
	<FunctionField
		render={(record) => {
			if (record.logoUrl) {
				return <a target="_blank" href={remoteConnectionConfig.basePath + record.logoUrl + "?X-FB-CLIENT=" + encodeURIComponent(apiClientID)} onClick={(e) => e.stopPropagation()}>{record.logoID}</a>
			}
			if (record.logoID) {
				return <a href="#" onClick={async (e) => { e.stopPropagation(); e.preventDefault(); const response = await FileVersionApi.v1ProtectedFileVersionsGlobalIdSignedUrlGet({ globalId: record.logoID, }); window.open(response, "_blank"); }}>{record.logoID}</a>;
			}
			return <span>No logo</span>;
		}}
	/>
);

export const UploadLogoButton = () => {
	const record = useRecordContext();
	const redirect = useRedirect();

	if (!record) {
		return null;
	}

	const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
		e.stopPropagation();
		e.preventDefault();

		redirect(
			`/Files/create?${new URLSearchParams({
				EntityGlobalID: String(record.globalID),
				PatternKey: "BankEnterpriseEntity.Logo",
			}).toString()}`
		);
	};

	return (
		<Tooltip title="Upload logo">
			<IconButton onClick={handleClick}>
				<UploadIcon />
			</IconButton>
		</Tooltip>
	);
};

export const BankEnterpriseList = () => (
	<List filters={BankEnterpriseFilters}>
		<DataTable bulkActionButtons={<BulkDeleteButtonX api={BankEnterpriseProvider} />}>
			<DataTable.Col source="globalID" abbr="GID" label="Global ID" />
			<DataTable.Col source="name" label="Name" />
			<DataTable.Col source="bic" label="BIC" />
			<DataTable.Col label="Logo" field={DownloadField} />
			<DataTable.Col label="Upload Logo">
				<UploadLogoButton />
			</DataTable.Col>
			<DataTable.Col>
				<EditButton />
			</DataTable.Col>
			<DataTable.Col>
				<DeleteButton mutationMode="pessimistic" />
			</DataTable.Col>
		</DataTable>
	</List>
);
