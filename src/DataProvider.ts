import type { DataProvider, RaRecord, GetOneParams, GetOneResult, DeleteParams, DeleteManyParams, CreateParams, UpdateParams } from "react-admin";
import { PredefinedOriginProvider } from './modules/PredefinedOrigins/PredefinedOriginProvider'

export const dataProvider: DataProvider = {
	getList: async (resource, params) => {
		switch(resource){
			case 'PredefinedOrigins':
				return PredefinedOriginProvider.getList(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},

	getOne: async <RecordType extends RaRecord = any>(resource: string, params: GetOneParams<RecordType>): Promise<GetOneResult<RecordType>> => {
		switch(resource){
			case 'PredefinedOrigins':
				return PredefinedOriginProvider.getOne(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},

	getMany: async () => ({ data: [] }),
	getManyReference: async () => ({ data: [], total: 0 }),
	create: async <RecordType extends RaRecord = any>(resource: string, params: CreateParams) => {
		switch(resource){
			case 'PredefinedOrigins':
				return PredefinedOriginProvider.create(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},
	update: async <RecordType extends RaRecord = any>(resource: string, params: UpdateParams) => {
		switch(resource){
			case 'PredefinedOrigins':
				return PredefinedOriginProvider.update(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},
	updateMany: async () => ({ data: [] }),
	delete: async <RecordType extends RaRecord = any>(resource: string, params: DeleteParams<RecordType>) => {
		switch(resource){
			case 'PredefinedOrigins':
				return PredefinedOriginProvider.delete(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},
	deleteMany: async <RecordType extends RaRecord = any>(resource: string, params: DeleteManyParams<RecordType>) => {
		switch(resource){
			case 'PredefinedOrigins':
				return PredefinedOriginProvider.deleteMany(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},
};
