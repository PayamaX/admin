import { Edit, SimpleForm, TextInput, FileInput, FileField } from 'react-admin';
import { Configuration, FilePatternProtectedApi, FilePatternProtectedParam, UploadedFileDownloadMode } from "../../api/gen/pro";

export const FileForm = () => (
	<SimpleForm>
		<FileInput source="File" label="File">
			<FileField source="src" title="title" />
		</FileInput>
		<TextInput source="EntityGlobalID" label="Entity Global ID" autoComplete="off" />
		<TextInput source="PatternKey" label="Pattern Key" autoComplete="off"/>
	</SimpleForm>
);