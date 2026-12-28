import type { Env } from "./worker.ts";
export function page(path: string, _req: Request, _env: Env): Response { return new Response("Not found " + path, { status: 404 }); }
