import type { TypedStartListening } from '@reduxjs/toolkit';
import type { ThunkExtra } from '@/shared/api';
import type { AppDispatch, RootState } from './store';

/** Тип функции подписки, которую app передаёт фичам при регистрации их listener'ов. */
export type AppStartListening = TypedStartListening<RootState, AppDispatch, ThunkExtra>;
