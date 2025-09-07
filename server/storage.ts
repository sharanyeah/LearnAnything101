import { type LearningPlan, type InsertLearningPlan, type Subtopic, type InsertSubtopic, type Resource, type InsertResource, type RoadmapDay, type InsertRoadmapDay, type Note, type InsertNote, type CompleteLearningPlan } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getLearningPlan(id: string): Promise<CompleteLearningPlan | undefined>;
  getAllLearningPlans(): Promise<LearningPlan[]>;
  getCurrentLearningPlan(): Promise<CompleteLearningPlan | undefined>;
  createLearningPlan(plan: InsertLearningPlan): Promise<LearningPlan>;
  updateLearningPlan(id: string, updates: Partial<LearningPlan>): Promise<LearningPlan | undefined>;
  setCurrentPlan(id: string): Promise<void>;
  
  createSubtopic(subtopic: InsertSubtopic): Promise<Subtopic>;
  updateSubtopic(id: string, updates: Partial<Subtopic>): Promise<Subtopic | undefined>;
  getSubtopicsByPlanId(planId: string): Promise<Subtopic[]>;
  
  createResource(resource: InsertResource): Promise<Resource>;
  updateResource(id: string, updates: Partial<Resource>): Promise<Resource | undefined>;
  getResourcesBySubtopicId(subtopicId: string): Promise<Resource[]>;
  
  createRoadmapDay(day: InsertRoadmapDay): Promise<RoadmapDay>;
  getRoadmapByPlanId(planId: string): Promise<RoadmapDay[]>;
  
  createNote(note: InsertNote): Promise<Note>;
  getNotesByPlanId(planId: string): Promise<Note[]>;
  deleteNote(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private learningPlans: Map<string, LearningPlan>;
  private subtopics: Map<string, Subtopic>;
  private resources: Map<string, Resource>;
  private roadmapDays: Map<string, RoadmapDay>;
  private notes: Map<string, Note>;
  private currentPlanId: string | null;

  constructor() {
    this.learningPlans = new Map();
    this.subtopics = new Map();
    this.resources = new Map();
    this.roadmapDays = new Map();
    this.notes = new Map();
    this.currentPlanId = null;
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage() {
    // This method would be overridden in client-side implementation
    // For now, keep server-side as is
  }

  private saveToLocalStorage() {
    // This method would be overridden in client-side implementation  
    // For now, keep server-side as is
  }

  async getLearningPlan(id: string): Promise<CompleteLearningPlan | undefined> {
    const plan = this.learningPlans.get(id);
    if (!plan) return undefined;

    const subtopics = Array.from(this.subtopics.values())
      .filter(s => s.planId === id)
      .sort((a, b) => a.orderIndex - b.orderIndex);

    const subtopicsWithResources = await Promise.all(
      subtopics.map(async (subtopic) => ({
        ...subtopic,
        resources: Array.from(this.resources.values())
          .filter(r => r.subtopicId === subtopic.id)
          .sort((a, b) => a.orderIndex - b.orderIndex),
      }))
    );

    const roadmap = Array.from(this.roadmapDays.values())
      .filter(r => r.planId === id)
      .sort((a, b) => a.day - b.day);

    const planNotes = Array.from(this.notes.values())
      .filter(n => n.planId === id)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());

    return {
      ...plan,
      subtopics: subtopicsWithResources,
      roadmap,
      notes: planNotes,
    };
  }

  async getAllLearningPlans(): Promise<LearningPlan[]> {
    return Array.from(this.learningPlans.values())
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getCurrentLearningPlan(): Promise<CompleteLearningPlan | undefined> {
    if (!this.currentPlanId) return undefined;
    return this.getLearningPlan(this.currentPlanId);
  }

  async setCurrentPlan(id: string): Promise<void> {
    if (this.learningPlans.has(id)) {
      this.currentPlanId = id;
    }
  }

  async createLearningPlan(insertPlan: InsertLearningPlan): Promise<LearningPlan> {
    const id = randomUUID();
    const now = new Date();
    const plan: LearningPlan = {
      ...insertPlan,
      id,
      progress: insertPlan.progress ?? 0,
      createdAt: now,
      updatedAt: now,
    };
    
    this.learningPlans.set(id, plan);
    this.currentPlanId = id;
    return plan;
  }

  async updateLearningPlan(id: string, updates: Partial<LearningPlan>): Promise<LearningPlan | undefined> {
    const plan = this.learningPlans.get(id);
    if (!plan) return undefined;

    const updatedPlan = {
      ...plan,
      ...updates,
      updatedAt: new Date(),
    };
    
    this.learningPlans.set(id, updatedPlan);
    return updatedPlan;
  }

  async createSubtopic(insertSubtopic: InsertSubtopic): Promise<Subtopic> {
    const id = randomUUID();
    const subtopic: Subtopic = {
      ...insertSubtopic,
      id,
      estimatedTime: insertSubtopic.estimatedTime ?? "1-2 hours",
      difficulty: insertSubtopic.difficulty ?? "Beginner",
      completed: insertSubtopic.completed ?? false,
      notes: insertSubtopic.notes ?? "",
    };
    
    this.subtopics.set(id, subtopic);
    return subtopic;
  }

  async updateSubtopic(id: string, updates: Partial<Subtopic>): Promise<Subtopic | undefined> {
    const subtopic = this.subtopics.get(id);
    if (!subtopic) return undefined;

    const updatedSubtopic = { ...subtopic, ...updates };
    this.subtopics.set(id, updatedSubtopic);
    return updatedSubtopic;
  }

  async getSubtopicsByPlanId(planId: string): Promise<Subtopic[]> {
    return Array.from(this.subtopics.values())
      .filter(s => s.planId === planId)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async createResource(insertResource: InsertResource): Promise<Resource> {
    const id = randomUUID();
    const resource: Resource = {
      ...insertResource,
      id,
      completed: insertResource.completed ?? false,
    };
    
    this.resources.set(id, resource);
    return resource;
  }

  async updateResource(id: string, updates: Partial<Resource>): Promise<Resource | undefined> {
    const resource = this.resources.get(id);
    if (!resource) return undefined;

    const updatedResource = { ...resource, ...updates };
    this.resources.set(id, updatedResource);
    return updatedResource;
  }

  async getResourcesBySubtopicId(subtopicId: string): Promise<Resource[]> {
    return Array.from(this.resources.values())
      .filter(r => r.subtopicId === subtopicId)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async createRoadmapDay(insertDay: InsertRoadmapDay): Promise<RoadmapDay> {
    const id = randomUUID();
    const day: RoadmapDay = {
      ...insertDay,
      id,
      completed: insertDay.completed ?? false,
      subtopicIds: Array.from(insertDay.subtopicIds),
    };
    
    this.roadmapDays.set(id, day);
    return day;
  }

  async getRoadmapByPlanId(planId: string): Promise<RoadmapDay[]> {
    return Array.from(this.roadmapDays.values())
      .filter(r => r.planId === planId)
      .sort((a, b) => a.day - b.day);
  }

  async createNote(insertNote: InsertNote): Promise<Note> {
    const id = randomUUID();
    const note: Note = {
      ...insertNote,
      id,
      planId: insertNote.planId ?? null,
      createdAt: new Date(),
    };
    
    this.notes.set(id, note);
    return note;
  }

  async getNotesByPlanId(planId: string): Promise<Note[]> {
    return Array.from(this.notes.values())
      .filter(n => n.planId === planId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async deleteNote(id: string): Promise<boolean> {
    return this.notes.delete(id);
  }
}

export const storage = new MemStorage();
