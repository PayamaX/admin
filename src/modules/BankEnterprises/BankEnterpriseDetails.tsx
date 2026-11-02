import { Show, SimpleShowLayout, TextField } from "react-admin";

export const BankEnterpriseDetails = () => (
	<Show>
		<SimpleShowLayout>
			<TextField source="globalID" label="Global ID" />
			<TextField source="name" />
			<TextField source="bic" />
			<TextField source="logo" />
		</SimpleShowLayout>
	</Show>
);
