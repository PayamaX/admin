import { Create } from 'react-admin';
import { FilePatternForm } from "./FilePatternForm";

export const FilePatternCreate = () => (
	<Create mutationMode='pessimistic'>
		<FilePatternForm/>
	</Create>
);