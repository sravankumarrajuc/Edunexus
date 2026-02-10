import { createContext, useState, useEffect, useContext } from "react";
import { api } from "@/lib/api";
import type { academicYear, user } from "@/types";

// 1. Create Context
const AuthContext = createContext<{
  user: user | null;
  setUser: React.Dispatch<React.SetStateAction<user | null>>;
  loading: boolean;
  year: academicYear | null;
}>({
  user: null,
  setUser: () => { },
  loading: true,
  year: null,
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<user | null>(null);
  const [loading, setLoading] = useState(true); // <--- Vital for preventing "flicker"
  const [year, setYear] = useState<academicYear | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check if user data exists in localStorage first (faster initial load)
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            setUser(JSON.parse(storedUser));
          } catch (e) {
            localStorage.removeItem("user");
          }
        }

        // Check if token exists before making request
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        setLoading(true);
        const { data } = await api.get("/users/profile");
        setUser(data.user);
        localStorage.setItem("user", JSON.stringify(data.user));
      } catch (error: any) {
        // Handle 401 gracefully - user is not authenticated
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    const fetchYear = async () => {
      try {
        // Check if token exists before making request
        const token = localStorage.getItem("token");
        if (!token) {
          setLoading(false);
          return;
        }

        const { data } = await api.get("/academic-years/current");
        setYear(data);
      } catch (error: any) {
        // Handle 401 gracefully
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
        }
        setYear(null);
      } finally {
        // Only set loading to false if checkAuth is not running
        if (!localStorage.getItem("token")) {
          setLoading(false);
        }
      }
    };

    checkAuth();
    fetchYear();
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, loading, year }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
