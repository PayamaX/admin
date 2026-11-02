import { Edit } from 'react-admin';
import { FilePatternForm } from "./FilePatternForm";

export const FilePatternEdit = () => (
	<Edit mutationMode='pessimistic'>
		<FilePatternForm/>
	</Edit>
);