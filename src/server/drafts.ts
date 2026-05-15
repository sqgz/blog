import { z } from "zod";

const writableDraftStatuses = ["DRAFT", "READY"] as const;

export type WritableDraftStatus = (typeof writableDraftStatuses)[number];

export type DraftInput = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string;
  category: string;
  status: WritableDraftStatus;
};

type DraftFieldErrors = Partial<Record<keyof DraftInput, string>>;

const draftInputSchema = z.object({
  title: z.string().trim().min(1, "标题不能为空"),
  slug: z.string().trim(),
  excerpt: z.string().trim().min(1, "摘要不能为空"),
  content: z.string().trim().min(1, "正文不能为空"),
  tags: z.string().trim().default(""),
  category: z.string().trim().default("未分类"),
  status: z.enum(writableDraftStatuses, {
    error: "第一版编辑器只能保存 DRAFT 或 READY 状态"
  })
});

export function createSlugFromTitle(title: string, now = new Date()): string {
  const normalizedTitle = title.trim();
  const slug = normalizedTitle
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");

  if (slug.length > 0 && !isMostlyNonLatinTitle(normalizedTitle, slug)) {
    return slug.slice(0, 80);
  }

  return `draft-${formatTimestamp(now)}`;
}

export function parseDraftInput(input: unknown): DraftInput | { errors: DraftFieldErrors } {
  const result = draftInputSchema.safeParse(input);

  const slugValue =
    typeof input === "object" && input !== null && "slug" in input
      ? String((input as { slug?: unknown }).slug ?? "").trim()
      : "";

  const slugError =
    slugValue.length > 0 && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slugValue)
      ? "Slug 只能包含小写字母、数字和连字符"
      : undefined;

  if (!result.success) {
    return { errors: { ...mapDraftErrors(result.error), ...(slugError ? { slug: slugError } : {}) } };
  }

  const slug = result.data.slug || createSlugFromTitle(result.data.title);
  if (slugError || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return {
      errors: {
        slug: slugError ?? "Slug 只能包含小写字母、数字和连字符"
      }
    };
  }

  return {
    ...result.data,
    slug
  };
}

function mapDraftErrors(error: z.ZodError): DraftFieldErrors {
  const errors: DraftFieldErrors = {};

  for (const issue of error.issues) {
    const field = issue.path[0];
    if (
      typeof field === "string" &&
      ["title", "slug", "excerpt", "content", "tags", "category", "status"].includes(field) &&
      !errors[field as keyof DraftInput]
    ) {
      errors[field as keyof DraftInput] = issue.message;
    }
  }

  return errors;
}

function formatTimestamp(date: Date): string {
  return date.toISOString().replace(/[-:TZ.]/g, "").slice(0, 14);
}

function isMostlyNonLatinTitle(title: string, slug: string): boolean {
  const nonAsciiCount = [...title].filter((char) => char.charCodeAt(0) > 127).length;
  const hasNonAscii = nonAsciiCount > 0;
  const hasSingleTokenSlug = !slug.includes("-");

  return hasNonAscii && hasSingleTokenSlug;
}
