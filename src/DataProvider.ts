import type { DataProvider, RaRecord, GetOneParams, GetOneResult, DeleteParams, DeleteManyParams, CreateParams, UpdateParams } from "react-admin";
import { RankedOriginProvider } from './modules/RankedOrigins/RankedOriginProvider'
import { PayamakReportProvider } from './modules/PayamakReports/PayamakReportProvider'
import { PayamakReportOriginProvider } from './modules/PayamakReports/PayamakReportOriginProvider'

export const dataProvider: DataProvider = {
	getList: async (resource, params) => {
		switch (resource) {
			case 'RankedOrigins':
				return RankedOriginProvider.getList(params);
			case 'PayamakReports':
				return PayamakReportProvider.getList(params);
			case 'PayamakReportOrigins':
				return PayamakReportOriginProvider.getList(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},

	getOne: async <RecordType extends RaRecord = any>(resource: string, params: GetOneParams<RecordType>): Promise<GetOneResult<RecordType>> => {
		switch (resource) {
			case 'RankedOrigins':
				return RankedOriginProvider.getOne(params);
			case 'PayamakReports':
				return PayamakReportProvider.getOne(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},

	getMany: async () => ({ data: [] }),
	getManyReference: async () => ({ data: [], total: 0 }),
	create: async <RecordType extends RaRecord = any>(resource: string, params: CreateParams) => {
		switch (resource) {
			case 'RankedOrigins':
				return RankedOriginProvider.create(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},
	update: async <RecordType extends RaRecord = any>(resource: string, params: UpdateParams) => {
		switch (resource) {
			case 'RankedOrigins':
				return RankedOriginProvider.update(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},
	updateMany: async () => ({ data: [] }),
	delete: async <RecordType extends RaRecord = any>(resource: string, params: DeleteParams<RecordType>) => {
		switch (resource) {
			case 'RankedOrigins':
				return RankedOriginProvider.delete(params);
			case 'PayamakReports':
				return PayamakReportProvider.delete(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},
	deleteMany: async <RecordType extends RaRecord = any>(resource: string, params: DeleteManyParams<RecordType>) => {
		switch (resource) {
			case 'RankedOrigins':
				return RankedOriginProvider.deleteMany(params);
			case 'PayamakReports':
				return PayamakReportProvider.deleteMany(params);
			default:
				throw new Error(`Unknown resource: ${resource}`)
		}
	},
};
