import type { APIRoute } from "astro";
import { createJsonResponse } from "@/server/api";
import { createHealthPayload } from "@/server/health";

export const prerender = false;

export const GET: APIRoute = () => createJsonResponse(createHealthPayload());
