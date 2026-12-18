import {create} from 'zustand';
import type {SessionUser} from '../model/session';

interface SessionState {
    user: SessionUser | null;
    accessToken: string | null;
    login: (user: SessionUser, accessToken:string) => void;
    logout: () => void;
}

export const useSessionStore = create<SessionState>()((set)=> ({
    user: null,
    accessToken: null,
    login: (user, accessToken)=> set({user, accessToken}),
    logout:()=> set({user:null, accessToken:null}),
}));