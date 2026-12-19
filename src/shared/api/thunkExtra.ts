import { createAsyncThunk } from '@reduxjs/toolkit';
import type { ApiClient } from './apiClient';
import type { MockControl } from './mock/mockServer';

/** Зависимости, которые внедряются во все thunk'и (DI через redux-thunk extraArgument). */
export interface ThunkExtra {
  api: ApiClient;
  mock: MockControl | null;
}

/**
 * Типизированная фабрика async thunk'ов. Не зависит от RootState,
 * поэтому её можно использовать в любой фиче без циклических импортов.
 */
export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  extra: ThunkExtra;
  rejectValue: string;
}>();
