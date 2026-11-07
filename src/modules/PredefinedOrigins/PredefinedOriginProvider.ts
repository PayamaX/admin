import type { DataProvider, RaRecord, GetOneParams, GetOneResult, DeleteParams, DeleteManyParams, CreateParams, UpdateParams, GetListParams, QueryFunctionContext } from "react-admin";
import { GetRequest, PagePredefinedOriginProtectedPortable, PredefinedOriginProtectedInput, PredefinedOriginsProtectedV1ControllerApi  } from "../../api/gen/pro";
import { remoteConnectionConfig } from '../../RemoteConnectionConfig'

const api = new PredefinedOriginsProtectedV1ControllerApi(remoteConnectionConfig);

export const PredefinedOriginProvider = {
	getList: async (params: GetListParams & QueryFunctionContext) => {
		console.log(params);
		var theParams: GetRequest = { pageable: {}};
		if (params.pagination) {
			theParams.pageable = { page: params.pagination?.page, size: params.pagination?.perPage, ...theParams };
		}
		if (params.sort) {
			theParams.pageable = { sort: [`${params.sort.field},${params.sort.order}`], ...theParams };
		}
		console.log(theParams);
		const result = await api.get(theParams);
		return {
			data: (result.content?.map((item) => ({ ...item, id: item.globalId })) as unknown as any[]) ?? [],
			total: result.totalElements ?? 0,
		};
	},

	getOne: async <RecordType extends RaRecord = any>(params: GetOneParams<RecordType>): Promise<GetOneResult<RecordType>> => {
		const result = await api.get2({
			globalId: String(params.id),
		});

		if (!result.globalId) {
			throw new Error("Missing globalID");
		}

		return {
			data: {
				id: result.globalId,
				...result,
			} as RecordType,
		};
	},

	getMany: async () => ({ data: [] }),
	getManyReference: async () => ({ data: [], total: 0 }),
	create: async <RecordType extends RaRecord = any>(params: CreateParams) => {
		var persistParams: PredefinedOriginProtectedInput = {
			globalId: null,
			origin: params.data.origin,
			rank: params.data.rank,
			position: params.data.position
		};
		var persisted = await api.post({ predefinedOriginProtectedInput: persistParams })
		return {
			data: {
				id: persisted.globalId,
				...persisted
			} as RecordType,
		};
	},
	update: async <RecordType extends RaRecord = any>(params: UpdateParams) => {
		var persistParams: PredefinedOriginProtectedInput = {
			globalId: null,
			origin: params.data.origin,
			rank: params.data.rank,
			position: params.data.position
		};
		var persisted = await api.post({ predefinedOriginProtectedInput: persistParams })
		return {
			data: {
				id: persisted.globalId,
				...persisted
			} as RecordType,
		};
	},
	updateMany: async () => ({ data: [] }),
	delete: async <RecordType extends RaRecord = any>({ id, previousData }: DeleteParams<RecordType>) => {
		const result = await api.delete1({ globalId: String(id) });

		return {
			data: {
				id: id,
				...previousData,
			} as RecordType,
		};
	},
	deleteMany: async <RecordType extends RaRecord = any>({ ids }: DeleteManyParams<RecordType>) => {
		var result = await api._delete({
			globalIds: ids.map(String),
		});
		return { data: ids };
	},
};
