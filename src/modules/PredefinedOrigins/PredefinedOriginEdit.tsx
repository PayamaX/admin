import { Edit } from 'react-admin';
import { PredefinedOriginForm } from "./PredefinedOriginForm";

export const PredefinedOriginEdit = () => (
	<Edit mutationMode='pessimistic'>
		<PredefinedOriginForm/>
	</Edit>
);