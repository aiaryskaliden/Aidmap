import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createReadStream, existsSync } from "node:fs";
import { join } from "node:path";
import { once } from "node:events";

// The portable runtime and model live outside the repository and the deployment.
const folder = join(process.env.LOCALAPPDATA, "AidMap", "Maple");
const server = join(folder, "llama-b13171", "llama-server.exe");
const model = join(folder, "Qwen3-4B-Instruct-2507-Q4_K_M.gguf");
if (!existsSync(server) || !existsSync(model)) {
  throw new Error(
    "Install the local runtime and model as described in docs/AI_ADVISOR.md.",
  );
}
const hash = createHash("sha256");
for await (const chunk of createReadStream(model)) hash.update(chunk);
if (
  hash.digest("hex") !==
  "3605803b982cb64aead44f6c1b2ae36e3acdb41d8e46c8a94c6533bc4c67e597"
) {
  throw new Error("The local model did not pass its integrity check.");
}
const child = spawn(
  server,
  [
    "--model",
    model,
    "--alias",
    "aidmap-maple",
    "--host",
    "127.0.0.1",
    "--port",
    "11439",
    "--threads",
    "6",
    "--ctx-size",
    "8192",
    "--parallel",
    "1",
    "--no-webui",
    "--log-disable",
  ],
  { windowsHide: true, stdio: "inherit" },
);
process.once("SIGINT", () => child.kill());
process.once("SIGTERM", () => child.kill());
const [exitCode] = await once(child, "exit");
process.exitCode = exitCode ?? 1;
