import { Edit, SimpleForm, TextInput, SelectInput } from 'react-admin';
import { Configuration, FilePatternProtectedApi, FilePatternProtectedParam, UploadedFileDownloadMode } from "../../api/gen/pro";

export const FilePatternForm = () => (
	<SimpleForm>
		<SelectInput
			source="downloadMode"
			label="Download Mode"
			choices={Object.values(UploadedFileDownloadMode).map(value => ({ id: value, name: value, }))}
		/>
		<TextInput source="entityType" label="EntityType Name" autoComplete="off"/>
		<TextInput source="propertyName" label="Property Name" autoComplete="off"/>
		<TextInput source="extensions" label="Extentions (without dot, separated with pipe |)" autoComplete="off"/>
		<TextInput source="maxLength" label="File max length (in bytes)" autoComplete="off"/>
		<TextInput source="authorizationExpression" label="Authorization Expression" autoComplete="off"/>
	</SimpleForm>
);