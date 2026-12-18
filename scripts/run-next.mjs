import { spawn } from "child_process";
import path from "path";

const cmd = process.argv[2] || "dev";
const extraArgs = process.argv.slice(3);
const wasmDir = path.resolve(process.cwd(), "node_modules/@next/swc-wasm-nodejs");
const nextBin = path.resolve(process.cwd(), "node_modules/next/dist/bin/next");

const args = [nextBin, cmd];
if (cmd === "dev" || cmd === "build") {
  args.push("--webpack");
}
args.push(...extraArgs);

const child = spawn(process.execPath, args, {
  stdio: "inherit",
  env: {
    ...process.env,
    NEXT_TEST_WASM_DIR: wasmDir,
  },
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
