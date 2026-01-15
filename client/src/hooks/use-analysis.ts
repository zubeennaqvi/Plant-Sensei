import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

export function useAnalysisResults(id: number) {
  return useQuery({
    queryKey: [api.analysis.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.analysis.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch analysis result");
      return api.analysis.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: [api.analysis.dashboard.path],
    queryFn: async () => {
      const res = await fetch(api.analysis.dashboard.path);
      if (!res.ok) throw new Error("Failed to fetch dashboard stats");
      return api.analysis.dashboard.responses[200].parse(await res.json());
    },
  });
}

export function useAnalyzeImage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (formData: FormData) => {
      // Note: We use fetch directly instead of apiRequest for FormData handling
      const res = await fetch(api.analysis.upload.path, {
        method: api.analysis.upload.method,
        body: formData,
        // Don't set Content-Type header, let browser set it with boundary for FormData
      });

      if (!res.ok) {
        if (res.status === 400) {
          const errorData = await res.json();
          // Try to parse with validation schema first
          const parsedError = api.analysis.upload.responses[400].safeParse(errorData);
          if (parsedError.success) {
             throw new Error(parsedError.data.message);
          }
           throw new Error("Invalid request data");
        }
        throw new Error("Analysis failed. Please try again.");
      }

      return api.analysis.upload.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.analysis.dashboard.path] });
      toast({
        title: "Analysis Complete",
        description: "Your plant image has been successfully processed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "Something went wrong during analysis.",
        variant: "destructive",
      });
    },
  });
}
