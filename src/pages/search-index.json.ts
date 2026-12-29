import type { APIRoute } from "astro";
import { searchIndex } from "../lib/site";

export const GET: APIRoute = () => Response.json(searchIndex);
