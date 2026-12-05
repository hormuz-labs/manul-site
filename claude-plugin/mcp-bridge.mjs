#!/usr/bin/env node
// Connects Claude to the Outreach app. Claude starts this as a stdio MCP server; it passes every line between
// Claude and the socket the running app listens on (src/main/mcp-server.ts). The app does all the work.
// No dependencies, so it runs with the Node that's already on the machine.

import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { connect } from "node:net";
import { homedir } from "node:os";
import { join } from "node:path";

// The installed app keeps its data under its ID (src/main/index.ts); a development build uses the package name.
// "Outreach" is where builds before 0.2 kept it.
const APP_DIRS = ["si.memloop.outreach", "consultancy-outreach", "Outreach"];
const BUNDLE_ID = "si.memloop.outreach";

function candidates() {
  if (process.env.OUTREACH_MCP_SOCKET) return [process.env.OUTREACH_MCP_SOCKET];
  if (process.platform === "win32") return [`\\\\.\\pipe\\outreach-mcp-${(process.env.USERNAME ?? "user").replace(/[^\w-]/g, "")}`];
  const base = process.platform === "darwin" ? join(homedir(), "Library", "Application Support") : process.env.XDG_CONFIG_HOME || join(homedir(), ".config");
  return APP_DIRS.map((d) => join(base, d, "mcp.sock"));
}

function tryConnect(path) {
  return new Promise((resolve) => {
    if (process.platform !== "win32" && !existsSync(path)) return resolve(null);
    const s = connect(path);
    s.once("connect", () => resolve(s));
    s.once("error", () => resolve(null));
  });
}

async function findApp() {
  for (const p of candidates()) {
    const s = await tryConnect(p);
    if (s) return s;
  }
  return null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main() {
  let socket = await findApp();
  // With a socket given explicitly (a test, or a custom setup) there's no app to open.
  if (!socket && process.platform === "darwin" && !process.env.OUTREACH_MCP_SOCKET) {
    // Open the installed app and give it a moment to start listening.
    execFile("open", ["-g", "-b", BUNDLE_ID], () => {});
    for (let i = 0; i < 40 && !socket; i++) {
      await sleep(500);
      socket = await findApp();
    }
  }
  if (!socket) {
    process.stderr.write("The Outreach app isn't running. Open it, then reconnect the outreach MCP server (/mcp in Claude Code).\n");
    process.exit(1);
  }
  process.stdin.pipe(socket);
  socket.pipe(process.stdout);
  process.stdin.on("end", () => socket.end());
  socket.on("close", () => process.exit(0));
  socket.on("error", (e) => {
    process.stderr.write(`Lost the connection to the Outreach app: ${e.message}\n`);
    process.exit(1);
  });
}

void main();
