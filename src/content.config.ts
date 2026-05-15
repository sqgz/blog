import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const posts = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string().min(1),
    description: z.string().min(1),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.string().min(1),
    tags: z.array(z.string().min(1)).default([]),
    series: z.string().optional(),
    difficulty: z.enum(["beginner", "intermediate", "advanced"]).default("beginner"),
    lab: z.string().optional(),
    draft: z.boolean().default(false),
    toc: z.boolean().default(true),
    cover: z.string().optional()
  })
});

export const collections = { posts };
