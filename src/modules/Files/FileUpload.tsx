import {
	Create,
	SimpleForm,
	TextInput,
	FileInput,
	FileField,
} from "react-admin";
import { useSearchParams } from "react-router-dom";

export const FileUpload = () => {
	const [searchParams] = useSearchParams();

	const entityGlobalID = searchParams.get("EntityGlobalID") ?? "";
	const patternKey = searchParams.get("PatternKey") ?? "";

	return (
		<Create mutationMode="pessimistic">
			<SimpleForm defaultValues={{ EntityGlobalID: entityGlobalID, PatternKey: patternKey, }} >
				<FileInput source="File" label="File">
					<FileField source="src" title="title" />
				</FileInput>
				<TextInput source="EntityGlobalID" label="Entity Global ID" autoComplete="off" />
				<TextInput source="PatternKey" label="Pattern Key" autoComplete="off" />
			</SimpleForm>
		</Create>
	);
};