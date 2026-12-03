import type { DataProvider, RaRecord, GetOneParams, GetOneResult, DeleteParams, DeleteManyParams, CreateParams, UpdateParams, GetListParams, QueryFunctionContext } from "react-admin";
import { GetProtectedRankedOriginsRequest, RankedOriginProtectedInput, RankedOriginProtectedPortable, RankedOriginsProtectedV1ControllerApi, ResponseError } from "../../api/gen/pro";
import { remoteConnectionConfig } from '../../RemoteConnectionConfig'

const api = new RankedOriginsProtectedV1ControllerApi(remoteConnectionConfig);

export const RankedOriginProvider = {
	getList: async (params: GetListParams & QueryFunctionContext) => {
		console.log(params);
		var theParams: GetProtectedRankedOriginsRequest = {};
		if (params.pagination) {
			theParams.page = params.pagination.page - 1;
			theParams.size = params.pagination?.perPage;
		}
		if (params.sort) {
			theParams.sort = [`${params.sort.field},${params.sort.order}`];
		}
		const filter = params.filter ?? {};
		const origin = typeof filter.Origin === "string" ? filter.Origin.trim() : typeof filter.origin === "string" ? filter.origin.trim() : "";
		if (origin !== "") {
			theParams.origin = origin;
		}
		console.log(theParams);
		const result = await api.getProtectedRankedOrigins(theParams);
		return {
			data: (result.content?.map((item) => ({ ...item, id: item.globalId })) as unknown as any[]) ?? [],
			total: result.page.totalElements ?? 0,
		};
	},

	getOne: async <RecordType extends RaRecord = any>(params: GetOneParams<RecordType>): Promise<GetOneResult<RecordType>> => {
		const result = await api.getProtectedRankedOriginByGlobalId({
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
		var persistParams: RankedOriginProtectedInput = {
			origin: params.data.origin,
			rank: params.data.rank,
			position: params.data.position
		};
		var persisted = await api.postProtectedRankedOrigin({ rankedOriginProtectedInput: persistParams })
		return {
			data: {
				id: persisted.globalId,
				...persisted
			} as RecordType,
		};
	},
	update: async <RecordType extends RaRecord = any>(params: UpdateParams) => {
		var persistParams: RankedOriginProtectedInput = {
			origin: params.data.origin,
			rank: params.data.rank,
			position: params.data.position
		};
		var persisted = await api.postProtectedRankedOrigin({ rankedOriginProtectedInput: persistParams })
		return {
			data: {
				id: persisted.globalId,
				...persisted
			} as RecordType,
		};
	},
	updateMany: async () => ({ data: [] }),
	delete: async <RecordType extends RaRecord = any>({ id, previousData }: DeleteParams<RecordType>) => {
		const result = await api.deleteProtectedRankedOrigin({ globalId: String(id) });

		return {
			data: {
				id: id,
				...previousData,
			} as RecordType,
		};
	},
	deleteMany: async <RecordType extends RaRecord = any>({ ids }: DeleteManyParams<RecordType>) => {
		var result = await api.deleteProtectedRankedOrigins({
			globalIds: ids.map(String),
		});
		return { data: ids };
	},

	findByGlobalId: async (globalId: string): Promise<RankedOriginProtectedPortable | null> => {
		try {
			const response = await api.getProtectedRankedOriginByGlobalIdRaw({ globalId });
			if (response.raw.status === 204) {
				return null;
			}
			return await response.value();
		} catch (error) {
			if (error instanceof ResponseError && error.response.status === 404) {
				return null;
			}
			throw error;
		}
	},

	findByOrigin: async (origin: string): Promise<RankedOriginProtectedPortable | null> => {
		try {
			const response = await api.getProtectedRankedOriginByOriginRaw({ origin });
			if (response.raw.status === 204) {
				return null;
			}
			return await response.value();
		} catch (error) {
			if (error instanceof ResponseError && error.response.status === 404) {
				return null;
			}
			throw error;
		}
	},

	save: async (input: RankedOriginProtectedInput) => {
		return api.postProtectedRankedOrigin({
			rankedOriginProtectedInput: input,
		});
	},

	saveMany: async (items: RankedOriginProtectedInput[]) => {
		return api.postProtectedRankedOrigins({
			rankedOriginBatchProtectedInput: { items },
		});
	},
};
