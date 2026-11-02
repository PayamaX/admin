import { Create } from 'react-admin';
import { BankEnterpriseForm } from "./BankEnterpriseForm";

export const BankEnterpriseCreate = () => (
	<Create mutationMode='pessimistic'>
		<BankEnterpriseForm/>
	</Create>
);