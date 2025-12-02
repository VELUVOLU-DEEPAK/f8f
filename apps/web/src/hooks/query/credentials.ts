import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/api";
import type { Credential } from "../mutation/credentials";

export type { Credential };

export const useCredentialsQuery = () => {
  const query = useQuery({
    queryKey: ["credentials"],
    queryFn: async (): Promise<Credential[]> => {
      const response = await axiosInstance.get("/api/v1/credential");
      return response.data;
    },
  });

  return {
    ...query,
    isLoading: query.isLoading,
    error: query.error,
    data: query.data,
  };
};
  return useQuery({
    queryKey: ["credentials"],
    queryFn: async (): Promise<Credential[]> => {
      const response = await axiosInstance.get("/api/v1/credential");
      return response.data;
    },
  });
};

export const useCredentialQuery = (id: string) => {
  const query = useQuery({
    queryKey: ["credential", id],
    queryFn: async (): Promise<Credential> => {
      const response = await axiosInstance.get(`/api/v1/credential/${id}`);
      return response.data;
    },
    enabled: !!id,
  });

  return {
    ...query,
    isLoading: query.isLoading,
    error: query.error,
    data: query.data,
  };
};
  return useQuery({
    queryKey: ["credential", id],
    queryFn: async (): Promise<Credential> => {
      const response = await axiosInstance.get(`/api/v1/credential/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};
