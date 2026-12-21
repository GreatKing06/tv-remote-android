import React, { createContext, useContext, useMemo } from 'react';

type TvRemoteContextValue = {
  connected: boolean;
};

const TvRemoteContext = createContext<TvRemoteContextValue>({
  connected: false,
});

export function TvRemoteProvider({ children }: { children: React.ReactNode }) {
  const value = useMemo(() => ({ connected: false }), []);
  return (
    <TvRemoteContext.Provider value={value}>
      {children}
    </TvRemoteContext.Provider>
  );
}

export function useTvRemote() {
  return useContext(TvRemoteContext);
}
