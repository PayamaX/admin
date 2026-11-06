import { Edit } from 'react-admin';
import { PayamakOriginForm } from "./PayamakOriginForm";

export const PayamakOriginEdit = () => (
	<Edit mutationMode='pessimistic'>
		<PayamakOriginForm/>
	</Edit>
);