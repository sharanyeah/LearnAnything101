import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const learningPlans = pgTable("learning_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  topic: text("topic").notNull(),
  duration: integer("duration").notNull(),
  progress: integer("progress").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const subtopics = pgTable("subtopics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  planId: varchar("plan_id").references(() => learningPlans.id).notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  estimatedTime: text("estimated_time").default("1-2 hours"),
  difficulty: text("difficulty").default("Beginner"),
  completed: boolean("completed").default(false),
  notes: text("notes").default(""),
  orderIndex: integer("order_index").notNull(),
});

export const resources = pgTable("resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  subtopicId: varchar("subtopic_id").references(() => subtopics.id).notNull(),
  title: text("title").notNull(),
  type: text("type").notNull(), // 'article', 'video', 'course'
  url: text("url").notNull(),
  description: text("description").notNull(),
  completed: boolean("completed").default(false),
  orderIndex: integer("order_index").notNull(),
});

export const roadmapDays = pgTable("roadmap_days", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  planId: varchar("plan_id").references(() => learningPlans.id).notNull(),
  day: integer("day").notNull(),
  date: text("date").notNull(),
  subtopicIds: jsonb("subtopic_ids").$type<string[]>().notNull(),
  completed: boolean("completed").default(false),
});

export const notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  planId: varchar("plan_id").references(() => learningPlans.id),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLearningPlanSchema = createInsertSchema(learningPlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSubtopicSchema = createInsertSchema(subtopics).omit({
  id: true,
});

export const insertResourceSchema = createInsertSchema(resources).omit({
  id: true,
});

export const insertRoadmapDaySchema = createInsertSchema(roadmapDays).omit({
  id: true,
});

export const insertNoteSchema = createInsertSchema(notes).omit({
  id: true,
  createdAt: true,
});

export type LearningPlan = typeof learningPlans.$inferSelect;
export type InsertLearningPlan = z.infer<typeof insertLearningPlanSchema>;

export type Subtopic = typeof subtopics.$inferSelect;
export type InsertSubtopic = z.infer<typeof insertSubtopicSchema>;

export type Resource = typeof resources.$inferSelect;
export type InsertResource = z.infer<typeof insertResourceSchema>;

export type RoadmapDay = typeof roadmapDays.$inferSelect;
export type InsertRoadmapDay = z.infer<typeof insertRoadmapDaySchema>;

export type Note = typeof notes.$inferSelect;
export type InsertNote = z.infer<typeof insertNoteSchema>;

export type CompleteLearningPlan = LearningPlan & {
  subtopics: (Subtopic & {
    resources: Resource[];
  })[];
  roadmap: RoadmapDay[];
  notes: Note[];
};
