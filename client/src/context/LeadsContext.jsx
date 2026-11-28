import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
} from "react";

import { getLeads } from "../services/leads.api";

const LeadsContext = createContext(null);

export function LeadsProvider({ children }) {
  // Leads data
  const [leads, setLeads] = useState([]);
  const [pagination, setPagination] = useState(null);

  // Request state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");

  // Pagination
  const [page, setPage] = useState(1);
  const limit = 10;

  // Filter setters that reset pagination
  const updateSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const updateStatusFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
  };

  const updateProjectFilter = (value) => {
    setProjectFilter(value);
    setPage(1);
  };

  // Fetch leads from backend
  const refreshLeads = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit,
      };

      if (search.trim()) {
        params.search = search.trim();
      }

      if (statusFilter !== "all") {
        params.status = statusFilter;
      }

      if (projectFilter !== "all") {
        params.projectId = projectFilter;
      }

      const result = await getLeads(params);

      setLeads(result.data ?? []);
      setPagination(result.pagination ?? null);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch leads.");
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, projectFilter]);

  // Automatically fetch whenever filters or page change
  useEffect(() => {
    refreshLeads();
  }, [refreshLeads]);

  const value = {
    leads,
    pagination,

    loading,
    error,

    search,
    updateSearch,

    statusFilter,
    updateStatusFilter,

    projectFilter,
    updateProjectFilter,

    page,
    setPage,

    refreshLeads,
  };

  return (
    <LeadsContext.Provider value={value}>{children}</LeadsContext.Provider>
  );
}

// Custom hook
export function useLeads() {
  const context = useContext(LeadsContext);

  if (!context) {
    throw new Error("useLeads must be used inside LeadsProvider");
  }

  return context;
}
