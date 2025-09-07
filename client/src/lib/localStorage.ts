import type { LearningPlan, Subtopic, Resource, RoadmapDay, Note, CompleteLearningPlan, InsertLearningPlan, InsertSubtopic, InsertResource, InsertRoadmapDay, InsertNote } from "@shared/schema";

export class LocalStorageService {
  private static readonly KEYS = {
    LEARNING_PLANS: 'studyTracker_learningPlans',
    SUBTOPICS: 'studyTracker_subtopics',
    RESOURCES: 'studyTracker_resources',
    ROADMAP_DAYS: 'studyTracker_roadmapDays',
    NOTES: 'studyTracker_notes',
    CURRENT_PLAN_ID: 'studyTracker_currentPlanId'
  };

  static saveData(key: string, data: any): void {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      console.error('Failed to save to localStorage:', error);
    }
  }

  static getData<T>(key: string, defaultValue: T): T {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error('Failed to read from localStorage:', error);
      return defaultValue;
    }
  }

  static generateId(): string {
    return 'id_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now().toString(36);
  }

  // Learning Plans
  static createLearningPlan(plan: InsertLearningPlan): LearningPlan {
    const plans = this.getLearningPlans();
    const newPlan: LearningPlan = {
      ...plan,
      id: this.generateId(),
      progress: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    plans.push(newPlan);
    this.saveData(this.KEYS.LEARNING_PLANS, plans);
    return newPlan;
  }

  static getLearningPlans(): LearningPlan[] {
    return this.getData(this.KEYS.LEARNING_PLANS, []);
  }

  static getLearningPlan(id: string): CompleteLearningPlan | undefined {
    const plans = this.getLearningPlans();
    const plan = plans.find(p => p.id === id);
    if (!plan) return undefined;

    const subtopics = this.getSubtopicsByPlanId(id);
    const subtopicsWithResources = subtopics.map(subtopic => ({
      ...subtopic,
      resources: this.getResourcesBySubtopicId(subtopic.id)
    }));
    
    const roadmap = this.getRoadmapByPlanId(id);
    const notes = this.getNotesByPlanId(id);

    return {
      ...plan,
      subtopics: subtopicsWithResources,
      roadmap,
      notes
    };
  }

  static updateLearningPlan(id: string, updates: Partial<LearningPlan>): LearningPlan | undefined {
    const plans = this.getLearningPlans();
    const index = plans.findIndex(p => p.id === id);
    if (index === -1) return undefined;
    
    plans[index] = { ...plans[index], ...updates, updatedAt: new Date() };
    this.saveData(this.KEYS.LEARNING_PLANS, plans);
    return plans[index];
  }

  // Subtopics
  static createSubtopic(subtopic: InsertSubtopic): Subtopic {
    const subtopics = this.getSubtopics();
    const newSubtopic: Subtopic = {
      ...subtopic,
      id: this.generateId(),
      completed: false,
      notes: null,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    subtopics.push(newSubtopic);
    this.saveData(this.KEYS.SUBTOPICS, subtopics);
    return newSubtopic;
  }

  static getSubtopics(): Subtopic[] {
    return this.getData(this.KEYS.SUBTOPICS, []);
  }

  static getSubtopicsByPlanId(planId: string): Subtopic[] {
    return this.getSubtopics().filter(s => s.planId === planId).sort((a, b) => a.orderIndex - b.orderIndex);
  }

  static updateSubtopic(id: string, updates: Partial<Subtopic>): Subtopic | undefined {
    const subtopics = this.getSubtopics();
    const index = subtopics.findIndex(s => s.id === id);
    if (index === -1) return undefined;
    
    subtopics[index] = { ...subtopics[index], ...updates, updatedAt: new Date() };
    this.saveData(this.KEYS.SUBTOPICS, subtopics);
    return subtopics[index];
  }

  // Resources
  static createResource(resource: InsertResource): Resource {
    const resources = this.getResources();
    const newResource: Resource = {
      ...resource,
      id: this.generateId(),
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    resources.push(newResource);
    this.saveData(this.KEYS.RESOURCES, resources);
    return newResource;
  }

  static getResources(): Resource[] {
    return this.getData(this.KEYS.RESOURCES, []);
  }

  static getResourcesBySubtopicId(subtopicId: string): Resource[] {
    return this.getResources().filter(r => r.subtopicId === subtopicId).sort((a, b) => a.orderIndex - b.orderIndex);
  }

  static updateResource(id: string, updates: Partial<Resource>): Resource | undefined {
    const resources = this.getResources();
    const index = resources.findIndex(r => r.id === id);
    if (index === -1) return undefined;
    
    resources[index] = { ...resources[index], ...updates, updatedAt: new Date() };
    this.saveData(this.KEYS.RESOURCES, resources);
    return resources[index];
  }

  // Roadmap Days
  static createRoadmapDay(day: InsertRoadmapDay): RoadmapDay {
    const days = this.getRoadmapDays();
    const newDay: RoadmapDay = {
      ...day,
      id: this.generateId(),
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    days.push(newDay);
    this.saveData(this.KEYS.ROADMAP_DAYS, days);
    return newDay;
  }

  static getRoadmapDays(): RoadmapDay[] {
    return this.getData(this.KEYS.ROADMAP_DAYS, []);
  }

  static getRoadmapByPlanId(planId: string): RoadmapDay[] {
    return this.getRoadmapDays().filter(d => d.planId === planId).sort((a, b) => a.day - b.day);
  }

  // Notes
  static createNote(note: InsertNote): Note {
    const notes = this.getNotes();
    const newNote: Note = {
      ...note,
      id: this.generateId(),
      createdAt: new Date()
    };
    notes.push(newNote);
    this.saveData(this.KEYS.NOTES, notes);
    return newNote;
  }

  static getNotes(): Note[] {
    return this.getData(this.KEYS.NOTES, []);
  }

  static getNotesByPlanId(planId: string): Note[] {
    return this.getNotes().filter(n => n.planId === planId).sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  static deleteNote(id: string): boolean {
    const notes = this.getNotes();
    const filteredNotes = notes.filter(n => n.id !== id);
    if (filteredNotes.length !== notes.length) {
      this.saveData(this.KEYS.NOTES, filteredNotes);
      return true;
    }
    return false;
  }

  static setCurrentPlanId(planId: string | null): void {
    if (planId) {
      localStorage.setItem(this.KEYS.CURRENT_PLAN_ID, planId);
    } else {
      localStorage.removeItem(this.KEYS.CURRENT_PLAN_ID);
    }
  }

  static getCurrentPlanId(): string | null {
    return localStorage.getItem(this.KEYS.CURRENT_PLAN_ID);
  }

  static getCurrentLearningPlan(): CompleteLearningPlan | undefined {
    const currentId = this.getCurrentPlanId();
    return currentId ? this.getLearningPlan(currentId) : undefined;
  }

  static clearAll(): void {
    Object.values(this.KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }
}