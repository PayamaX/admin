import { Admin, ListGuesser, Resource, EditGuesser } from "react-admin";
import { Layout } from "./Layout";
import { dataProvider } from "./DataProvider";
import { authProvider } from "./AuthProvider";
import { PredefinedOriginCreate, PredefinedOriginEdit, PredefinedOriginDetails, PredefinedOrigins } from './modules/PredefinedOrigins/PredefinedOriginPackage'
import PredefinedOriginIcon from "@mui/icons-material/Book";
import { Dashboard } from './modules/Dashboard';

export const App = () => (
	<Admin authProvider={authProvider} dataProvider={dataProvider} layout={Layout} dashboard={Dashboard}>
		<Resource name="PredefinedOrigins" options={{label: "Predefined Origins"}} icon={PredefinedOriginIcon} list={PredefinedOrigins} show={PredefinedOriginDetails} edit={PredefinedOriginEdit} create={PredefinedOriginCreate} />
	</Admin>
);
