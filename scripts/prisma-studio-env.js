const fs = require("fs");
const path = require("path");
const { spawn, execSync } = require("child_process");

function readDatabaseUrl() {
  const envPath = path.resolve(".env");
  if (!fs.existsSync(envPath)) {
    console.error("Missing .env");
    process.exit(1);
  }
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  const line = lines.find((l) => l.trim().startsWith("DATABASE_URL="));
  if (!line) {
    console.error("DATABASE_URL not found in .env");
    process.exit(1);
  }
  const value = line.split("=").slice(1).join("=").replace(/^"|"$/g, "").trim();
  if (!value) {
    console.error("DATABASE_URL empty");
    process.exit(1);
  }
  return value;
}

function resolveNpmCmd() {
  const npmExec = process.env.npm_execpath;
  if (npmExec && fs.existsSync(npmExec)) {
    return { cmd: process.execPath, args: [npmExec, "exec", "--", "prisma", "studio"] };
  }

  try {
    if (process.platform === "win32") {
      const out = execSync("where npm", { stdio: ["ignore", "pipe", "ignore"] })
        .toString()
        .split(/\r?\n/)[0]
        .trim();
      if (out) return { cmd: out, args: ["exec", "--", "prisma", "studio"] };
    } else {
      const out = execSync("which npm", { stdio: ["ignore", "pipe", "ignore"] })
        .toString()
        .trim();
      if (out) return { cmd: out, args: ["exec", "--", "prisma", "studio"] };
    }
  } catch {
    // fall through
  }

  console.error("npm not found in PATH");
  process.exit(1);
}

const env = { ...process.env, DATABASE_URL: readDatabaseUrl() };
const { cmd, args } = resolveNpmCmd();

const child = spawn(cmd, args, { stdio: "inherit", env });
child.on("exit", (code) => process.exit(code ?? 0));
