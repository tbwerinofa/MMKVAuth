import { create } from "zustand";
import { User } from "../model/User";
import { getItem, removeItem, setItem } from "./storage";

interface AuthStore {
  isAuthenticated: boolean;
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  accessTokenExpiration: number | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  checkAuth: () => void;
  refreshAccessToken: () => void;
}
export const useAuthStore = create<AuthStore>((set, get) => ({
  isAuthenticated: false,
  accessToken: null,
  refreshToken: null,
  user: null,
  accessTokenExpiration: null,
  login: async (username: string, password: string) => {
    try {
      const response = await fetch("https://dummyjson.com/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Login failed");
      }
      const data = await response.json();
      const currentUser: User = {
        username: data.username,
        email: data.email,
        gender: data.gender,
        lastname: data.lastname,
      };
      console.log(data);
      const authData = {
        isAuthenticated: true,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        user: currentUser,
        accessTokenExpiration: Date.now() + 60 * 60 * 1000,
      };

      setItem("authData", authData);
      set(authData);

      return true;
    } catch (error) {
      console.error(error);
      return false;
    }
  },
  logout: () => {
    removeItem("authData");
    set({
      isAuthenticated: false,
      accessToken: null,
      refreshToken: null,
      user: null,
      accessTokenExpiration: null,
    });
  },
  checkAuth: async () => {
    const authData = getItem("authData");
    if (!authData) {
      return false;
    }
    const { accessToken, accessTokenExpiration, refreshToken } = authData;

    if (accessToken && accessTokenExpiration > Date.now()) {
      set(authData);
      return true;
    }

    if (refreshToken) {
      set(authData);
      return await get().refreshAccessToken();
    }
    return false;
  },
  refreshAccessToken: async () => {
    try {
      const refreshToken = get();
      const response = await fetch("https://dummyjson.com/auth/refresh", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to refresh token");
      }
      const data = await response.json();
      const newAuthData = {
        ...get(),
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        accessTokenExpiration: Date.now() + 60 * 60 * 1000,
      };
      setItem("authData", newAuthData);
      set(newAuthData);
      return true;
    } catch (error) {
      console.error("Refresh token error:", error);
      get().logout();
      return false;
    }
  },
}));
