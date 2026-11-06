import { Create } from 'react-admin';
import { PayamakOriginForm } from "./PayamakOriginForm";

export const PayamakOriginCreate = () => (
	<Create mutationMode='pessimistic'>
		<PayamakOriginForm/>
	</Create>
);