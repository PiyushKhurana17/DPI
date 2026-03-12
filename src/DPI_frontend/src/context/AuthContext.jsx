import { createContext, useContext, useEffect, useState } from "react";
import { AuthClient } from "@dfinity/auth-client";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [authClient, setAuthClient] = useState(null);
  const [identity, setIdentity] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize AuthClient once
  useEffect(() => {
    async function init() {
      const client = await AuthClient.create();
      setAuthClient(client);

      const isAuthenticated = await client.isAuthenticated();
      if (isAuthenticated) {
        setIdentity(client.getIdentity());
      } else {
        setIdentity(null);
      }

      setLoading(false);
    }
    init();
  }, []);

  const login = async () => {
    if (!authClient) return;

    const isLocal =
      window.location.hostname === "localhost" ||
      window.location.hostname.endsWith(".localhost");

    await authClient.login({
      identityProvider: isLocal
        ? "http://rdmx6-jaaaa-aaaaa-aaadq-cai.localhost:4943"
        : "https://identity.ic0.app",
      onSuccess: () => {
        setIdentity(authClient.getIdentity());
        window.location.reload();
      },
    });
  };

  const logout = async () => {
    if (!authClient) return;

    await authClient.logout();
    setIdentity(null);
    window.location.reload();
  };

  return (
    <AuthContext.Provider
      value={{
        authClient,
        identity,
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
