import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Plugin } from "vite";
import { loadEnv } from "vite";

const frontendDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(frontendDir, "..");

/**
 * Serves the Vercel-style serverless functions in ../api under /api/<func>
 * during `vite dev`, mirroring the /api/:func/:id -> /api/:func?id=:id
 * rewrite from vercel.json, so the app runs fully local on one origin.
 */
export function apiFunctions(): Plugin {
  return {
    name: "zeitum-api-functions",
    configureServer(server) {
      // backend env lives in api/.env; repo-root files (e.g. from
      // `vercel env pull`) act as fallback. Real env vars win over both.
      for (const dir of [path.join(repoRoot, "api"), repoRoot]) {
        const env = loadEnv(server.config.mode, dir, "");
        for (const [key, value] of Object.entries(env)) {
          if (process.env[key] === undefined) process.env[key] = value;
        }
      }

      server.middlewares.use(async (req, res, next) => {
        const url = new URL(req.url ?? "/", "http://localhost");
        const match = url.pathname.match(/^\/api\/([^/]+)(?:\/([^/?]+))?\/?$/);
        if (!match) return next();
        const [, func, id] = match;

        try {
          const mod = await server.ssrLoadModule(
            `/@fs${path.join(repoRoot, "api", func, "index.ts")}`,
          );
          if (typeof mod.default !== "function") {
            throw new Error(`api/${func} has no default export`);
          }

          const query: Record<string, string> = {};
          for (const [key, value] of url.searchParams) query[key] = value;
          if (id !== undefined) query.id = decodeURIComponent(id);

          let statusCode = 200;
          const vres = {
            status(code: number) {
              statusCode = code;
              return this;
            },
            json(payload: unknown) {
              send(
                res,
                statusCode,
                JSON.stringify(payload),
                "application/json",
              );
            },
            send(payload: unknown) {
              send(res, statusCode, String(payload), "text/plain");
            },
          };

          await mod.default(
            {
              method: req.method,
              headers: req.headers,
              query,
              body: await readBody(req),
            },
            vres,
          );
          if (!res.writableEnded) res.end();
        } catch (err) {
          console.error(`[api/${func}]`, err);
          if (!res.writableEnded) {
            send(
              res,
              500,
              err instanceof Error ? err.message : String(err),
              "text/plain",
            );
          }
        }
      });
    },
  };
}

function send(
  res: {
    statusCode: number;
    setHeader: (k: string, v: string) => void;
    end: (b: string) => void;
  },
  code: number,
  body: string,
  type: string,
) {
  res.statusCode = code;
  res.setHeader("content-type", type);
  res.end(body);
}

function readBody(req: NodeJS.ReadableStream): Promise<unknown> {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => {
      if (!data) return resolve(undefined);
      try {
        resolve(JSON.parse(data));
      } catch {
        resolve(data);
      }
    });
  });
}
