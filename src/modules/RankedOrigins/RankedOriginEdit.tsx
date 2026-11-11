import { Edit } from 'react-admin';
import { RankedOriginForm } from "./RankedOriginForm";

export const RankedOriginEdit = () => (
	<Edit mutationMode='pessimistic'>
		<RankedOriginForm />
	</Edit>
);