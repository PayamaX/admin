import { Edit, SimpleForm, TextInput, SelectInput } from 'react-admin';

export const RankedOriginForm = () => (
	<SimpleForm>
		<TextInput source="origin" label="Origin (Full Number or Title)" autoComplete="off" />
		<TextInput source="rank" label="Rank (Between 0.0~1.0)" autoComplete="off" />
		<TextInput source="position" label="Position (0...)" autoComplete="off" />
		<TextInput source="comment" label="Comment" autoComplete="off" />
	</SimpleForm>
);