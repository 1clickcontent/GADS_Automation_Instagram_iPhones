import { chromium } from "playwright"
import fs from "fs"

async function main() {
  console.log("🚀 Starting GADS auto login...")

  const browser = await chromium.launch({ headless: false })
  const context = await browser.newContext()
  const page = await context.newPage()

  console.log("🌐 Opening https://gads.1clickcontent.de ...")
  await page.goto("https://gads.1clickcontent.de", { waitUntil: "networkidle" })

  console.log("🔎 Waiting for login form...")
  await page.waitForSelector("form", { timeout: 20000 })

  console.log("✍️ Filling login form...")
  await page.getByLabel("Username").fill("admin")
  await page.getByLabel("Password").fill("Xmp8vz25!")

  console.log("🔐 Logging in...")
  await Promise.all([
    page.waitForNavigation({ waitUntil: "networkidle" }),
    page.getByRole("button", { name: /log in/i }).click(),
  ])

  console.log("✅ Logged in successfully, waiting for dashboard...")

  await page.waitForSelector("#devices-container, .device-buttons", { timeout: 30000 })
  console.log("📱 Device dashboard detected!")

  await page.screenshot({ path: "gads-dashboard.png", fullPage: true })
  console.log("📸 Screenshot saved: gads-dashboard.png")

  // 🧠 Ambil token dari sessionStorage atau localStorage
  const token = await page.evaluate(() =>
    sessionStorage.getItem("access_token") || localStorage.getItem("access_token")
  )

  if (token) {
    console.log("🔑 Access Token:", token.slice(0, 50) + "...")
  } else {
    console.warn("⚠️ Token not found (will rely on cookies only)")
  }

  // 💾 Simpan cookies + storage
  const state = await context.storageState()
  fs.writeFileSync("auth.json", JSON.stringify(state, null, 2))
  console.log("💾 Saved auth session to auth.json ✅")

  await browser.close()
  console.log("🏁 Done! Now run: pnpm dlx tsx useDevice.ts SE20_05")
}

main().catch(console.error)
