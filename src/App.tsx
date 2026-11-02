import { Admin, ListGuesser, Resource, EditGuesser } from "react-admin";
import { Layout } from "./Layout";
import { dataProvider } from "./DataProvider";
import { authProvider } from "./AuthProvider";
import { FilePatternCreate, FilePatternEdit, FilePatternDetails, FilePatternList } from './modules/FilePatterns/FilePattern'
import { FileDetails, FileList, FileUpload } from './modules/Files/File'
import { FileVersionDetails, FileVersionList } from './modules/FileVersions/FileVersion'
import { BankEnterpriseCreate, BankEnterpriseEdit, BankEnterpriseDetails, BankEnterpriseList } from './modules/BankEnterprises/BankEnterprise'
import FilePatternIcon from "@mui/icons-material/Book";
import { Dashboard } from './modules/Dashboard';

export const App = () => (
	<Admin authProvider={authProvider} dataProvider={dataProvider} layout={Layout} dashboard={Dashboard}>
		<Resource name="FilePatterns" options={{label: "File Patterns"}} icon={FilePatternIcon} list={FilePatternList} show={FilePatternDetails} edit={FilePatternEdit} create={FilePatternCreate} />
		<Resource name="Files" options={{label: "Files"}} list={FileList} create={FileUpload} />
		<Resource name="FileVersions" options={{label: "File Versions"}} list={FileVersionList} />
		<Resource name="BankEnterprises" options={{label: "Bank Enterprises"}} list={BankEnterpriseList} show={BankEnterpriseDetails} edit={BankEnterpriseEdit} create={BankEnterpriseCreate} />
	</Admin>
);
