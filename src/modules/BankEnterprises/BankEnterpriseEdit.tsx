import { Edit, SimpleForm, TextInput, FileInput, FileField } from 'react-admin';

export const BankEnterpriseEdit = () => (
	<Edit mutationMode='pessimistic'>
		<SimpleForm>
			<TextInput source="name" label="Name" autoComplete="off" />
			<TextInput source="bic" label="BIC" autoComplete="off" />
		</SimpleForm>
	</Edit>
);