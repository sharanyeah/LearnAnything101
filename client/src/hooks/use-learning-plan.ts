import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { CompleteLearningPlan, InsertLearningPlan, LearningPlan } from "@shared/schema";
import { LocalApi } from "@/lib/localApi";
import { useLocation } from "wouter";

export function useLearningPlan(planId?: string) {
  const [location] = useLocation();
  const pathPlanId = location.match(/\/plan\/([^/]+)/)?.[1];
  const actualPlanId = planId || pathPlanId;
  
  return useQuery<CompleteLearningPlan | null>({
    queryKey: ["learning-plan", actualPlanId],
    queryFn: () => actualPlanId ? LocalApi.getLearningPlan(actualPlanId) : Promise.resolve(null),
    enabled: !!actualPlanId,
  });
}

export function useAllLearningPlans() {
  return useQuery<LearningPlan[]>({
    queryKey: ["learning-plans"],
    queryFn: () => LocalApi.getLearningPlans(),
  });
}

export function useCreateLearningPlan() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: InsertLearningPlan) => {
      return LocalApi.createLearningPlan(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["learning-plans"] });
    },
  });
}

export function useUpdateLearningPlan() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<CompleteLearningPlan> }) => {
      return LocalApi.updateLearningPlan(id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["learning-plan"] });
      queryClient.invalidateQueries({ queryKey: ["learning-plans"] });
    },
  });
}

export function useUpdateSubtopic() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      return LocalApi.updateSubtopic(id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["learning-plan"] });
    },
  });
}

export function useUpdateResource() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: any }) => {
      return LocalApi.updateResource(id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["learning-plan"] });
    },
  });
}