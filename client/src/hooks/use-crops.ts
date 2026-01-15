import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertCropData } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useCrops() {
  return useQuery({
    queryKey: [api.crops.list.path],
    queryFn: async () => {
      const res = await fetch(api.crops.list.path);
      if (!res.ok) throw new Error("Failed to fetch crops");
      return api.crops.list.responses[200].parse(await res.json());
    },
  });
}

export function useCreateCrop() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertCropData) => {
      const validated = api.crops.create.input.parse(data);
      const res = await fetch(api.crops.create.path, {
        method: api.crops.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
      });

      if (!res.ok) throw new Error("Failed to create crop");
      return api.crops.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.crops.list.path] });
      toast({
        title: "Crop Added",
        description: "New crop data has been successfully saved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create crop. Please try again.",
        variant: "destructive",
      });
    },
  });
}
