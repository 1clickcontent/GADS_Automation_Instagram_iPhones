import { execSync } from "child_process"

console.log("🔐 Step 1: Login ke GADS...")
execSync("pnpm dlx tsx autoLoginGads.ts", { stdio: "inherit" })

console.log("⚙️ Step 2: Gunakan device SE20_05...")
execSync("pnpm dlx tsx useDevice.ts SE20_05", { stdio: "inherit" })
