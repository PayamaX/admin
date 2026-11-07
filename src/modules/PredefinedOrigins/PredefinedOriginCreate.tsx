import { Create } from 'react-admin';
import { PredefinedOriginForm } from "./PredefinedOriginForm";

export const PredefinedOriginCreate = () => (
	<Create mutationMode='pessimistic'>
		<PredefinedOriginForm/>
	</Create>
);