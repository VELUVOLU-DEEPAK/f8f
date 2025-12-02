import { useQuery } from "@tanstack/react-query";
import axiosInstance from "@/lib/api";

export type AvailableTrigger = {
  id: string;
  name: string;
  description: string;
  parameters?: Record<string, any>;
};

export type AvailableAction = {
  id: string;
  name: string;
  description: string;
  parameters?: Record<string, any>;
};

export type AvailableCredentialsApplication = {
  id: string;
  name: string;
  description: string;
  parameters?: Record<string, any>;
};

export const useAvailableTriggersQuery = () => {
  const query = useQuery({
    queryKey: ["available", "triggers"],
    queryFn: async (): Promise<AvailableTrigger[]> => {
      const response = await axiosInstance.get("/api/v1/available/triggers");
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
    queryKey: ["available", "triggers"],
    queryFn: async (): Promise<AvailableTrigger[]> => {
      const response = await axiosInstance.get("/api/v1/available/triggers");
      return response.data;
    },
  });
};

export const useAvailableTriggerQuery = (id: string) => {
  const query = useQuery({
    queryKey: ["available", "triggers", id],
    queryFn: async (): Promise<AvailableTrigger> => {
      const response = await axiosInstance.get(
        `/api/v1/available/triggers/${id}`,
      );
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
    queryKey: ["available", "triggers", id],
    queryFn: async (): Promise<AvailableTrigger> => {
      const response = await axiosInstance.get(
        `/api/v1/available/triggers/${id}`,
      );
      return response.data;
    },
    enabled: !!id,
  });
};

export const useAvailableActionsQuery = () => {
  const query = useQuery({
    queryKey: ["available", "actions"],
    queryFn: async (): Promise<AvailableAction[]> => {
      const response = await axiosInstance.get("/api/v1/available/actions");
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
    queryKey: ["available", "actions"],
    queryFn: async (): Promise<AvailableAction[]> => {
      const response = await axiosInstance.get("/api/v1/available/actions");
      return response.data;
    },
  });
};

export const useAvailableActionQuery = (id: string) => {
  const query = useQuery({
    queryKey: ["available", "actions", id],
    queryFn: async (): Promise<AvailableAction> => {
      const response = await axiosInstance.get(
        `/api/v1/available/actions/${id}`,
      );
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
    queryKey: ["available", "actions", id],
    queryFn: async (): Promise<AvailableAction> => {
      const response = await axiosInstance.get(
        `/api/v1/available/actions/${id}`,
      );
      return response.data;
    },
    enabled: !!id,
  });
};

export const useAvailableCredentialsQuery = () => {
  const query = useQuery({
    queryKey: ["available", "credentials"],
    queryFn: async (): Promise<AvailableCredentialsApplication[]> => {
      const response = await axiosInstance.get("/api/v1/available/credentials");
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
    queryKey: ["available", "credentials"],
    queryFn: async (): Promise<AvailableCredentialsApplication[]> => {
      const response = await axiosInstance.get("/api/v1/available/credentials");
      return response.data;
    },
  });
};

export const useAvailableCredentialQuery = (id: string) => {
  const query = useQuery({
    queryKey: ["available", "credentials", id],
    queryFn: async (): Promise<AvailableCredentialsApplication> => {
      const response = await axiosInstance.get(
        `/api/v1/available/credentials/${id}`,
      );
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
    queryKey: ["available", "credentials", id],
    queryFn: async (): Promise<AvailableCredentialsApplication> => {
      const response = await axiosInstance.get(
        `/api/v1/available/credentials/${id}`,
      );
      return response.data;
    },
    enabled: !!id,
  });
};
