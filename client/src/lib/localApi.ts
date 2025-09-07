import { LocalStorageService } from './localStorage';
import type { LearningPlan, Subtopic, Resource, Note, CompleteLearningPlan, InsertLearningPlan, InsertSubtopic, InsertResource, InsertNote } from "@shared/schema";

export class LocalApi {
  // Learning Plans
  static async getLearningPlans(): Promise<LearningPlan[]> {
    return LocalStorageService.getLearningPlans();
  }

  static async getLearningPlan(id: string): Promise<CompleteLearningPlan | null> {
    const plan = LocalStorageService.getLearningPlan(id);
    return plan || null;
  }

  static async getCurrentLearningPlan(): Promise<CompleteLearningPlan | null> {
    const plan = LocalStorageService.getCurrentLearningPlan();
    return plan || null;
  }

  static async createLearningPlan(plan: InsertLearningPlan): Promise<LearningPlan> {
    return LocalStorageService.createLearningPlan(plan);
  }

  static async updateLearningPlan(id: string, updates: Partial<LearningPlan>): Promise<LearningPlan | null> {
    const updated = LocalStorageService.updateLearningPlan(id, updates);
    return updated || null;
  }

  // Subtopics
  static async createSubtopic(subtopic: InsertSubtopic): Promise<Subtopic> {
    return LocalStorageService.createSubtopic(subtopic);
  }

  static async updateSubtopic(id: string, updates: Partial<Subtopic>): Promise<Subtopic | null> {
    const updated = LocalStorageService.updateSubtopic(id, updates);
    return updated || null;
  }

  // Resources
  static async createResource(resource: InsertResource): Promise<Resource> {
    return LocalStorageService.createResource(resource);
  }

  static async updateResource(id: string, updates: Partial<Resource>): Promise<Resource | null> {
    const updated = LocalStorageService.updateResource(id, updates);
    return updated || null;
  }

  // Roadmap Days
  static async createRoadmapDay(day: any): Promise<any> {
    return LocalStorageService.createRoadmapDay(day);
  }

  // Notes
  static async createNote(note: InsertNote): Promise<Note> {
    return LocalStorageService.createNote(note);
  }

  static async getNotesByPlanId(planId: string): Promise<Note[]> {
    return LocalStorageService.getNotesByPlanId(planId);
  }

  static async deleteNote(id: string): Promise<boolean> {
    return LocalStorageService.deleteNote(id);
  }

  // Set current plan
  static async setCurrentPlan(planId: string): Promise<void> {
    LocalStorageService.setCurrentPlanId(planId);
  }
}