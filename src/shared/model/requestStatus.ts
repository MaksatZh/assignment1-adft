/** Единый жизненный цикл асинхронного запроса во всех слайсах. */
export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface AsyncState {
  status: RequestStatus;
  error: string | null;
}

export const initialAsyncState: AsyncState = { status: 'idle', error: null };
