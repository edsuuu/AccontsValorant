/* eslint-disable @typescript-eslint/no-explicit-any */
import storage from 'redux-persist/lib/storage';
import { createTransform, persistReducer, PersistConfig } from 'redux-persist';
import { Reducer } from 'redux';
import { omit } from 'lodash';

interface AuthState {
    isLoggedIn: boolean;
    token: string | null;
    user: {
        id: string | null;
        nome: string | null;
        login: string | null;
        email: string | null;
        permission: string | null;
    };
    isLoading: boolean;
}

interface RootState {
    auth: AuthState;
}

type PersistedState = {
    _persist: {
        version: number;
        rehydrated: boolean;
    };
} & RootState;

const removePassword = (auth: AuthState) => omit(auth, 'user.password') as AuthState;

const persistConfig: PersistConfig<RootState> = {
    key: 'token-api-valorant',
    storage,
    whitelist: ['auth'],
    transforms: [createTransform(removePassword, removePassword)],
};

const createPersistedReducer = (reducers: Reducer<RootState>): Reducer<PersistedState> => {
    const persistedReducer = persistReducer<RootState>(persistConfig, reducers);
    return persistedReducer;
};

export default createPersistedReducer;
