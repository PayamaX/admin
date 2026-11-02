import { Show, SimpleShowLayout, TextField } from "react-admin";

export const FileVersionDetails = () => (
	<Show>
		<SimpleShowLayout>
			<TextField source="globalID" label="Global ID" />
			<TextField source="downloadMode" />
			<TextField source="key" />
			<TextField source="entityType" />
			<TextField source="propertName" />
			<TextField source="extensions" />
			<TextField source="id" />
		</SimpleShowLayout>
	</Show>
);
