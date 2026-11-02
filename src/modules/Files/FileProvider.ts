import type { DataProvider, RaRecord, GetOneParams, GetOneResult, DeleteParams, DeleteManyParams, CreateParams, UpdateParams, GetListParams, QueryFunctionContext } from "react-admin";
import { V1ProtectedFilesPostRequest, V1ProtectedFilesGetRequest, CompareWithTextOperators, FileProtectedApi } from "../../api/gen/pro";
import { remoteConnectionConfig } from '../../RemoteConnectionConfig'
import { Update } from "vite/types/hmrPayload.js";

const api = new FileProtectedApi(remoteConnectionConfig);

export const FileProvider = {
	getList: async (params: GetListParams & QueryFunctionContext) => {
		console.log(params);
		var theParams: V1ProtectedFilesGetRequest = {};
		if (params.pagination) {
			theParams = { index: params.pagination?.page, size: params.pagination?.perPage, ...theParams };
		}
		if (params.sort) {
			theParams = { sortOrders: [`${params.sort.field}:${params.sort.order}`], ...theParams };
		}
		if (params.filter.Pattern) {
			theParams = { patternExactValue: params.filter.Pattern , ...theParams };
		}
		console.log(theParams);
		const result = await api.v1ProtectedFilesGet(theParams);
		return {
			data: (result.items?.map((item) => ({ ...item, id: item.globalID })) as unknown as any[]) ?? [],
			total: result.count ?? 0,
		};
	},

	getOne: async <RecordType extends RaRecord = any>(params: GetOneParams<RecordType>): Promise<GetOneResult<RecordType>> => {
		const result = await api.v1ProtectedFilesGlobalIdGet({
			globalId: String(params.id),
		});

		if (!result.globalID) {
			throw new Error("Missing globalID");
		}

		return {
			data: {
				id: result.globalID,
				...result,
			} as RecordType,
		};
	},

	getMany: async () => ({ data: [] }),
	getManyReference: async () => ({ data: [], total: 0 }),
	create: async <RecordType extends RaRecord = any>(params: CreateParams) => {
		console.log(params.data.File);
		console.log(params.data.File?.rawFile);
		var persistParams: V1ProtectedFilesPostRequest = {
			globalID: undefined,
			entityGlobalID: params.data.EntityGlobalID,
			patternKey: params.data.PatternKey,
			file: params.data.File.rawFile,
		};
		var persisted = await api.v1ProtectedFilesPost(persistParams)
		return {
			data: {
				id: persisted.globalID,
				...persisted
			} as RecordType,
		};
	},
	updateMany: async () => ({ data: [] }),
	delete: async <RecordType extends RaRecord = any>({ id, previousData }: DeleteParams<RecordType>) => {
		const result = await api.v1ProtectedFilesGlobalIdDelete({ globalId: String(id) });

		return {
			data: {
				id: result.globalID,
				...result,
			} as RecordType,
		};
	},
	deleteMany: async <RecordType extends RaRecord = any>({ ids }: DeleteManyParams<RecordType>) => {
		var result = await api.v1ProtectedFilesDelete({
			ids: ids.map(String),
		});
		return { data: ids };
	},
};
