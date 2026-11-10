import { Create } from 'react-admin';
import { RankedOriginForm } from "./RankedOriginForm";

export const RankedOriginCreate = () => (
	<Create mutationMode='pessimistic'>
		<RankedOriginForm />
	</Create>
);