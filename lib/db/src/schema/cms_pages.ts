import { pgTable, text, boolean, timestamp, uuid, jsonb } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const cmsPagesTable = pgTable("cms_pages", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  content: text("content"),
  excerpt: text("excerpt"),
  status: text("status").notNull().default("draft"), // "draft" | "published" | "archived"
  type: text("type").notNull().default("page"), // "page" | "blog" | "faq" | "legal"
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  metaKeywords: text("meta_keywords"),
  featuredImage: text("featured_image"),
  authorId: uuid("author_id").references(() => usersTable.id, { onDelete: "set null" }),
  tags: jsonb("tags"),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  isDeleted: boolean("is_deleted").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const cmsMediaTable = pgTable("cms_media", {
  id: uuid("id").primaryKey().defaultRandom(),
  filename: text("filename").notNull(),
  originalName: text("original_name").notNull(),
  mimeType: text("mime_type").notNull(),
  size: text("size").notNull(),
  url: text("url").notNull(),
  alt: text("alt"),
  caption: text("caption"),
  uploadedBy: uuid("uploaded_by").references(() => usersTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type CmsPage = typeof cmsPagesTable.$inferSelect;
export type InsertCmsPage = typeof cmsPagesTable.$inferInsert;
export type CmsMedia = typeof cmsMediaTable.$inferSelect;
