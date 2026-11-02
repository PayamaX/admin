import { Edit, SimpleForm, TextInput, FileInput, FileField } from 'react-admin';
import { Configuration, BankEnterpriseProtectedApi, BankEnterpriseProtectedParam, UploadedFileDownloadMode } from "../../api/gen/pro";

export const BankEnterpriseForm = () => (
	<SimpleForm>
		<TextInput source="name" label="Name" autoComplete="off" />
		<TextInput source="bic" label="BIC" autoComplete="off" />
	</SimpleForm>
);