import {create} from 'zustand';
import type {SessionUser} from '../model/session';

interface SessionState {
    user: SessionUser | null;
    accessToken: string | null;
    login: (user: SessionUser, accessToken:string) => void;
    updateUser: (patch: Partial<SessionUser>) => void;
    logout: () => void;
}

export const useSessionStore = create<SessionState>()((set)=> ({
    user: null,
    accessToken: null,
    login: (user, accessToken)=> set({user, accessToken}),
    updateUser: (patch) =>
        set((state) => (state.user ? { user: { ...state.user, ...patch } } : state)),
    logout:()=> set({user:null, accessToken:null}),
}));