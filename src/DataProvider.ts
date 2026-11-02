import type { DataProvider, RaRecord, GetOneParams, GetOneResult, DeleteParams, DeleteManyParams, CreateParams, UpdateParams } from "react-admin";
import { FilePatternProvider } from './modules/FilePatterns/FilePatternProvider'
import { FileProvider } from './modules/Files/FileProvider'
import { FileVersionProvider } from './modules/FileVersions/FileVersionProvider'
import { BankEnterpriseProvider } from './modules/BankEnterprises/BankEnterpriseProvider'

export const dataProvider: DataProvider = {
	getList: async (resource, params) => {
		switch(resource){
			case 'FilePatterns':
				return FilePatternProvider.getList(params);
			case 'Files':
				return FileProvider.getList(params);
			case 'FileVersions':
				return FileVersionProvider.getList(params);
			case 'BankEnterprises':
				return BankEnterpriseProvider.getList(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},

	getOne: async <RecordType extends RaRecord = any>(resource: string, params: GetOneParams<RecordType>): Promise<GetOneResult<RecordType>> => {
		switch(resource){
			case 'FilePatterns':
				return FilePatternProvider.getOne(params);
			case 'Files':
				return FileProvider.getOne(params);
			case 'FileVersions':
				return FileVersionProvider.getOne(params);
			case 'BankEnterprises':
				return BankEnterpriseProvider.getOne(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},

	getMany: async () => ({ data: [] }),
	getManyReference: async () => ({ data: [], total: 0 }),
	create: async <RecordType extends RaRecord = any>(resource: string, params: CreateParams) => {
		switch(resource){
			case 'FilePatterns':
				return FilePatternProvider.create(params);
			case 'Files':
				return FileProvider.create(params);
			case 'FileVersions':
				throw new Error(`Create of resource ${resource} is not supported`);
			case 'BankEnterprises':
				return BankEnterpriseProvider.create(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},
	update: async <RecordType extends RaRecord = any>(resource: string, params: UpdateParams) => {
		switch(resource){
			case 'FilePatterns':
				return FilePatternProvider.update(params);
			case 'Files':
				throw new Error(`Update of resource ${resource} is not supported`);
			case 'FileVersions':
				throw new Error(`Update of resource ${resource} is not supported`);
			case 'BankEnterprises':
				return BankEnterpriseProvider.update(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},
	updateMany: async () => ({ data: [] }),
	delete: async <RecordType extends RaRecord = any>(resource: string, params: DeleteParams<RecordType>) => {
		switch(resource){
			case 'FilePatterns':
				return FilePatternProvider.delete(params);
			case 'Files':
				return FileProvider.delete(params);
			case 'FileVersions':
				return FileVersionProvider.delete(params);
			case 'BankEnterprises':
				return BankEnterpriseProvider.delete(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},
	deleteMany: async <RecordType extends RaRecord = any>(resource: string, params: DeleteManyParams<RecordType>) => {
		switch(resource){
			case 'FilePatterns':
				return FilePatternProvider.deleteMany(params);
			case 'Files':
				return FileProvider.deleteMany(params);
			case 'FileVersions':
				return FileVersionProvider.deleteMany(params);
			case 'BankEnterprises':
				return BankEnterpriseProvider.deleteMany(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},
};
