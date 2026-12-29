import type { APIRoute } from "astro";
import domain from "../../CNAME?raw";

export const GET: APIRoute = () => new Response(domain);
