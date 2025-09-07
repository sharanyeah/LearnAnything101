// server/index.ts
import express2 from "express";

// server/routes.ts
import { createServer } from "http";

// server/storage.ts
import { randomUUID } from "crypto";
var MemStorage = class {
  learningPlans;
  subtopics;
  resources;
  roadmapDays;
  notes;
  currentPlanId;
  constructor() {
    this.learningPlans = /* @__PURE__ */ new Map();
    this.subtopics = /* @__PURE__ */ new Map();
    this.resources = /* @__PURE__ */ new Map();
    this.roadmapDays = /* @__PURE__ */ new Map();
    this.notes = /* @__PURE__ */ new Map();
    this.currentPlanId = null;
  }
  async getLearningPlan(id) {
    const plan = this.learningPlans.get(id);
    if (!plan) return void 0;
    const subtopics2 = Array.from(this.subtopics.values()).filter((s) => s.planId === id).sort((a, b) => a.orderIndex - b.orderIndex);
    const subtopicsWithResources = await Promise.all(
      subtopics2.map(async (subtopic) => ({
        ...subtopic,
        resources: Array.from(this.resources.values()).filter((r) => r.subtopicId === subtopic.id).sort((a, b) => a.orderIndex - b.orderIndex)
      }))
    );
    const roadmap = Array.from(this.roadmapDays.values()).filter((r) => r.planId === id).sort((a, b) => a.day - b.day);
    const planNotes = Array.from(this.notes.values()).filter((n) => n.planId === id).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return {
      ...plan,
      subtopics: subtopicsWithResources,
      roadmap,
      notes: planNotes
    };
  }
  async getAllLearningPlans() {
    return Array.from(this.learningPlans.values()).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  async getCurrentLearningPlan() {
    if (!this.currentPlanId) return void 0;
    return this.getLearningPlan(this.currentPlanId);
  }
  async setCurrentPlan(id) {
    if (this.learningPlans.has(id)) {
      this.currentPlanId = id;
    }
  }
  async createLearningPlan(insertPlan) {
    const id = randomUUID();
    const now = /* @__PURE__ */ new Date();
    const plan = {
      ...insertPlan,
      id,
      progress: insertPlan.progress ?? 0,
      createdAt: now,
      updatedAt: now
    };
    this.learningPlans.set(id, plan);
    this.currentPlanId = id;
    return plan;
  }
  async updateLearningPlan(id, updates) {
    const plan = this.learningPlans.get(id);
    if (!plan) return void 0;
    const updatedPlan = {
      ...plan,
      ...updates,
      updatedAt: /* @__PURE__ */ new Date()
    };
    this.learningPlans.set(id, updatedPlan);
    return updatedPlan;
  }
  async createSubtopic(insertSubtopic) {
    const id = randomUUID();
    const subtopic = {
      ...insertSubtopic,
      id,
      estimatedTime: insertSubtopic.estimatedTime ?? "1-2 hours",
      difficulty: insertSubtopic.difficulty ?? "Beginner",
      completed: insertSubtopic.completed ?? false,
      notes: insertSubtopic.notes ?? ""
    };
    this.subtopics.set(id, subtopic);
    return subtopic;
  }
  async updateSubtopic(id, updates) {
    const subtopic = this.subtopics.get(id);
    if (!subtopic) return void 0;
    const updatedSubtopic = { ...subtopic, ...updates };
    this.subtopics.set(id, updatedSubtopic);
    return updatedSubtopic;
  }
  async getSubtopicsByPlanId(planId) {
    return Array.from(this.subtopics.values()).filter((s) => s.planId === planId).sort((a, b) => a.orderIndex - b.orderIndex);
  }
  async createResource(insertResource) {
    const id = randomUUID();
    const resource = {
      ...insertResource,
      id,
      completed: insertResource.completed ?? false
    };
    this.resources.set(id, resource);
    return resource;
  }
  async updateResource(id, updates) {
    const resource = this.resources.get(id);
    if (!resource) return void 0;
    const updatedResource = { ...resource, ...updates };
    this.resources.set(id, updatedResource);
    return updatedResource;
  }
  async getResourcesBySubtopicId(subtopicId) {
    return Array.from(this.resources.values()).filter((r) => r.subtopicId === subtopicId).sort((a, b) => a.orderIndex - b.orderIndex);
  }
  async createRoadmapDay(insertDay) {
    const id = randomUUID();
    const day = {
      ...insertDay,
      id,
      completed: insertDay.completed ?? false,
      subtopicIds: Array.from(insertDay.subtopicIds)
    };
    this.roadmapDays.set(id, day);
    return day;
  }
  async getRoadmapByPlanId(planId) {
    return Array.from(this.roadmapDays.values()).filter((r) => r.planId === planId).sort((a, b) => a.day - b.day);
  }
  async createNote(insertNote) {
    const id = randomUUID();
    const note = {
      ...insertNote,
      id,
      planId: insertNote.planId ?? null,
      createdAt: /* @__PURE__ */ new Date()
    };
    this.notes.set(id, note);
    return note;
  }
  async getNotesByPlanId(planId) {
    return Array.from(this.notes.values()).filter((n) => n.planId === planId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
  async deleteNote(id) {
    return this.notes.delete(id);
  }
};
var storage = new MemStorage();

// shared/schema.ts
import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
var learningPlans = pgTable("learning_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  topic: text("topic").notNull(),
  duration: integer("duration").notNull(),
  progress: integer("progress").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow()
});
var subtopics = pgTable("subtopics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  planId: varchar("plan_id").references(() => learningPlans.id).notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  estimatedTime: text("estimated_time").default("1-2 hours"),
  difficulty: text("difficulty").default("Beginner"),
  completed: boolean("completed").default(false),
  notes: text("notes").default(""),
  orderIndex: integer("order_index").notNull()
});
var resources = pgTable("resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subtopicId: varchar("subtopic_id").references(() => subtopics.id).notNull(),
  title: text("title").notNull(),
  type: text("type").notNull(),
  // 'article', 'video', 'course'
  url: text("url").notNull(),
  description: text("description").notNull(),
  completed: boolean("completed").default(false),
  orderIndex: integer("order_index").notNull()
});
var roadmapDays = pgTable("roadmap_days", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  planId: varchar("plan_id").references(() => learningPlans.id).notNull(),
  day: integer("day").notNull(),
  date: text("date").notNull(),
  subtopicIds: jsonb("subtopic_ids").$type().notNull(),
  completed: boolean("completed").default(false)
});
var notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  planId: varchar("plan_id").references(() => learningPlans.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow()
});
var insertLearningPlanSchema = createInsertSchema(learningPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true
});
var insertSubtopicSchema = createInsertSchema(subtopics).omit({
  id: true
});
var insertResourceSchema = createInsertSchema(resources).omit({
  id: true
});
var insertRoadmapDaySchema = createInsertSchema(roadmapDays).omit({
  id: true
});
var insertNoteSchema = createInsertSchema(notes).omit({
  id: true,
  createdAt: true
});

// server/routes.ts
async function registerRoutes(app2) {
  app2.get("/api/learning-plans", async (req, res) => {
    try {
      const plans = await storage.getAllLearningPlans();
      res.json(plans);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch learning plans" });
    }
  });
  app2.get("/api/learning-plan/:id", async (req, res) => {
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
  app2.get("/api/learning-plan/current", async (req, res) => {
    try {
      const plan = await storage.getCurrentLearningPlan();
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch current learning plan" });
    }
  });
  app2.post("/api/learning-plan/:id/set-current", async (req, res) => {
    try {
      const { id } = req.params;
      await storage.setCurrentPlan(id);
      const plan = await storage.getLearningPlan(id);
      res.json(plan);
    } catch (error) {
      res.status(500).json({ message: "Failed to set current learning plan" });
    }
  });
  app2.post("/api/learning-plan", async (req, res) => {
    try {
      const validatedData = insertLearningPlanSchema.parse(req.body);
      const plan = await storage.createLearningPlan(validatedData);
      res.status(201).json(plan);
    } catch (error) {
      res.status(400).json({ message: "Invalid learning plan data" });
    }
  });
  app2.patch("/api/learning-plan/:id", async (req, res) => {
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
  app2.post("/api/subtopic", async (req, res) => {
    try {
      const validatedData = insertSubtopicSchema.parse(req.body);
      const subtopic = await storage.createSubtopic(validatedData);
      res.status(201).json(subtopic);
    } catch (error) {
      res.status(400).json({ message: "Invalid subtopic data" });
    }
  });
  app2.patch("/api/subtopic/:id", async (req, res) => {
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
  app2.post("/api/resource", async (req, res) => {
    try {
      const validatedData = insertResourceSchema.parse(req.body);
      const resource = await storage.createResource(validatedData);
      res.status(201).json(resource);
    } catch (error) {
      res.status(400).json({ message: "Invalid resource data" });
    }
  });
  app2.patch("/api/resource/:id", async (req, res) => {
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
  app2.post("/api/roadmap", async (req, res) => {
    try {
      const validatedData = insertRoadmapDaySchema.parse(req.body);
      const day = await storage.createRoadmapDay(validatedData);
      res.status(201).json(day);
    } catch (error) {
      res.status(400).json({ message: "Invalid roadmap day data" });
    }
  });
  app2.post("/api/note", async (req, res) => {
    try {
      const validatedData = insertNoteSchema.parse(req.body);
      const note = await storage.createNote(validatedData);
      res.status(201).json(note);
    } catch (error) {
      res.status(400).json({ message: "Invalid note data" });
    }
  });
  app2.delete("/api/note/:id", async (req, res) => {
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
  const httpServer = createServer(app2);
  return httpServer;
}

// server/vite.ts
import express from "express";
import fs from "fs";
import path2 from "path";
import { createServer as createViteServer, createLogger } from "vite";

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    runtimeErrorOverlay(),
    ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
      await import("@replit/vite-plugin-cartographer").then(
        (m) => m.cartographer()
      )
    ] : []
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets")
    }
  },
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true
  },
  server: {
    fs: {
      strict: true,
      deny: ["**/.*"]
    }
  }
});

// server/vite.ts
import { nanoid } from "nanoid";
var viteLogger = createLogger();
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        import.meta.dirname,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}

// server/index.ts
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = parseInt(process.env.PORT || "5000", 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true
  }, () => {
    log(`serving on port ${port}`);
  });
})();
