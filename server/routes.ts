import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertLearningPlanSchema, insertSubtopicSchema, insertResourceSchema, insertRoadmapDaySchema, insertNoteSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/learning-plans", async (req, res) => {
    try {
      const plans = await storage.getAllLearningPlans();
      res.json(plans);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch learning plans" });
    }
  });

  app.get("/api/learning-plan/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const plan = await storage.getLearningPlan(id);
      if (!plan) {
        return res.status(404).json({ message: "Learning plan not found" });
      }
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch learning plan" });
    }
  });

  app.get("/api/learning-plan/current", async (req, res) => {
    try {
      const plan = await storage.getCurrentLearningPlan();
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch current learning plan" });
    }
  });

  app.post("/api/learning-plan/:id/set-current", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.setCurrentPlan(id);
      const plan = await storage.getLearningPlan(id);
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Failed to set current learning plan" });
    }
  });

  app.post("/api/learning-plan", async (req, res) => {
    try {
      const validatedData = insertLearningPlanSchema.parse(req.body);
      const plan = await storage.createLearningPlan(validatedData);
      res.status(201).json(plan);
    } catch (error) {
      res.status(400).json({ message: "Invalid learning plan data" });
    }
  });

  app.patch("/api/learning-plan/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const plan = await storage.updateLearningPlan(id, req.body);
      if (!plan) {
        return res.status(404).json({ message: "Learning plan not found" });
      }
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Failed to update learning plan" });
    }
  });

  app.post("/api/subtopic", async (req, res) => {
    try {
      const validatedData = insertSubtopicSchema.parse(req.body);
      const subtopic = await storage.createSubtopic(validatedData);
      res.status(201).json(subtopic);
    } catch (error) {
      res.status(400).json({ message: "Invalid subtopic data" });
    }
  });

  app.patch("/api/subtopic/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const subtopic = await storage.updateSubtopic(id, req.body);
      if (!subtopic) {
        return res.status(404).json({ message: "Subtopic not found" });
      }
      res.json(subtopic);
    } catch (error) {
      res.status(500).json({ message: "Failed to update subtopic" });
    }
  });

  app.post("/api/resource", async (req, res) => {
    try {
      const validatedData = insertResourceSchema.parse(req.body);
      const resource = await storage.createResource(validatedData);
      res.status(201).json(resource);
    } catch (error) {
      res.status(400).json({ message: "Invalid resource data" });
    }
  });

  app.patch("/api/resource/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const resource = await storage.updateResource(id, req.body);
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      res.json(resource);
    } catch (error) {
      res.status(500).json({ message: "Failed to update resource" });
    }
  });

  app.post("/api/roadmap", async (req, res) => {
    try {
      const validatedData = insertRoadmapDaySchema.parse(req.body);
      const day = await storage.createRoadmapDay(validatedData);
      res.status(201).json(day);
    } catch (error) {
      res.status(400).json({ message: "Invalid roadmap day data" });
    }
  });

  app.get("/api/note", async (req, res) => {
    try {
      const { planId } = req.query;
      if (!planId) {
        return res.status(400).json({ message: "planId is required" });
      }
      const notes = await storage.getNotesByPlanId(planId as string);
      res.json(notes);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch notes" });
    }
  });

  app.post("/api/note", async (req, res) => {
    try {
      const validatedData = insertNoteSchema.parse(req.body);
      const note = await storage.createNote(validatedData);
      res.status(201).json(note);
    } catch (error) {
      res.status(400).json({ message: "Invalid note data" });
    }
  });

  app.delete("/api/note/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteNote(id);
      if (!deleted) {
        return res.status(404).json({ message: "Note not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete note" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
