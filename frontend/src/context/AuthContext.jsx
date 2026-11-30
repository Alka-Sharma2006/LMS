import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { authApi } from '../api/authApi';
import { AUTH_EVENTS, ROLES } from '../utils/constants';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearSession = useCallback(() => {
    setUser(null);
    queryClient.clear();
  }, [queryClient]);

  const fetchAndSetCurrentUser = useCallback(async () => {
    const data = await authApi.getCurrentUser();
    const currentUser = data?.user;
    if (!currentUser) throw new Error('Account profile not found');
    const currentId = currentUser._id || currentUser.id;
    if (!currentId || !Object.values(ROLES).includes(currentUser.role)) {
      throw new Error('Invalid account session');
    }
    const normalized = {
      ...currentUser,
      _id: currentId,
      id: currentId,
      role: currentUser.role,
    };
    setUser(normalized);
    return normalized;
  }, []);

  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      try {
        await fetchAndSetCurrentUser();
      } catch {
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    verifySession();

    const handleUnauthorized = () => {
      clearSession();
    };

    window.addEventListener(AUTH_EVENTS.UNAUTHORIZED, handleUnauthorized);
    return () => {
      isMounted = false;
      window.removeEventListener(AUTH_EVENTS.UNAUTHORIZED, handleUnauthorized);
    };
  }, [clearSession, fetchAndSetCurrentUser]);

  const login = useCallback(
    async ({ email, password, portal }) => {
      if (portal === 'faculty' || portal === 'admin') {
        const data = await authApi.loginFaculty({
          email,
          password,
          role: portal,
        });
        try {
          const currentUser = await fetchAndSetCurrentUser();
          if (currentUser.role !== portal) {
            throw new Error(`This account cannot use the ${portal} portal`);
          }
          return currentUser;
        } catch (error) {
          setUser(null);
          throw error;
        }
      }

      const data = await authApi.loginStudent({ email, password });
      if (!data?.user) throw new Error('Login failed');
      const fullStudent = await fetchAndSetCurrentUser();
      return fullStudent;
    },
    [fetchAndSetCurrentUser]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear client state even if the server is temporarily unreachable.
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    return fetchAndSetCurrentUser();
  }, [fetchAndSetCurrentUser]);

  const value = useMemo(
    () => ({
      user,
      role: user?.role || null,
      isAuthenticated: Boolean(user),
      isLoading,
      login,
      logout,
      refreshUser,
    }),
    [user, isLoading, login, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
