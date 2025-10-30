"use client";

import { createContext, useContext } from "react";

interface IAuth {
  id: string;
  name: string;
  email: string;
}

interface IContext {
  auth: IAuth;
}

interface IProvider {
  authenticatedUser: IAuth;
  children: React.ReactNode;
}

const authContext = createContext({} as IContext);

export function AuthProvider({ authenticatedUser, children }: IProvider) {
  return (
    <authContext.Provider value={{ auth: authenticatedUser }}>
      {children}
    </authContext.Provider>
  )
}

export function useAuth() {
  const { auth } = useContext(authContext);
  return auth;
}
