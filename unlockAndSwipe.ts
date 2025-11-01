// unlockAndSwipe.ts
import { chromium } from "playwright"
import fs from "fs"

const BASE_URL = "https://gads.1clickcontent.de"
const TARGET = process.argv[2] || "00008030-00012C64362B402E"
const USERNAME = "admin"
const PASSWORD = "Xmp8vz25!"

async function authenticate() {
  console.log("🔐 Authenticating to GADS API...")
  const res = await fetch(`${BASE_URL}/authenticate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: USERNAME, password: PASSWORD }),
  })
  if (!res.ok) throw new Error(`Login failed: ${res.status}`)
  const data = await res.json()
  if (!data.access_token) throw new Error("No access_token in response")

  fs.writeFileSync("auth-token.json", JSON.stringify(data, null, 2))
  console.log("✅ Auth success!")
  return data.access_token
}

async function main() {
  const token = await authenticate()

  if (!fs.existsSync("auth.json")) {
    console.error("❌ auth.json not found! Jalankan dulu autoLoginGads.ts")
    process.exit(1)
  }

  const browser = await chromium.launch({ headless: false })
  const context = await browser.newContext({
    storageState: "auth.json",
  })
  const page = await context.newPage()

  console.log("🌐 Opening GADS dashboard with existing session...")
  await page.goto(`${BASE_URL}/devices`, { waitUntil: "domcontentloaded" })
  await page.waitForSelector("#devices-container .device-box", { timeout: 60000 })
  console.log("📱 Devices loaded!")

  const devices = await page.$$eval(".device-box", (boxes) =>
    boxes.map((box) => {
      const texts = Array.from(
        box.querySelectorAll("ul li span.MuiTypography-root")
      ).map((el) => el.textContent?.trim() || "")

      const name = texts.find((t) => /SE20|iPhone/i.test(t)) || "Unknown"
      const udid = texts.find((t) => /[0-9A-Fa-f-]{24,}/.test(t)) || "N/A"
      const available =
        box.querySelector(".available-status")?.textContent?.includes("Available") || false

      return { name, udid, available }
    })
  )

  console.table(devices)
  const target = devices.find((d) => d.udid.includes(TARGET))
  if (!target) throw new Error(`❌ Device ${TARGET} not found`)
  if (!target.available) throw new Error(`⚠️ Device ${target.name} not available`)

  console.log(`🖱️ Clicking “Use” on ${target.name} (${target.udid})...`)
  const deviceBox = page.locator(".device-box", { hasText: target.udid })
  await deviceBox.locator("button.device-buttons").click()
  await page.waitForTimeout(3000)

  // Helper function
  async function doPost(endpoint: string, body?: any) {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    const text = await res.text()
    try {
      return JSON.parse(text)
    } catch {
      return text
    }
  }

  // Unlock device
  console.log("🔓 Unlocking device...")
  const unlock = await doPost(`/device/${target.udid}/unlock`)
  console.log("✅ Unlock response:", unlock)

  // Swipe up
  console.log("🧭 Swiping up to unlock screen...")
  const swipe = await doPost(`/device/${target.udid}/swipe`, {
    x: 187.5,
    y: 600,
    endX: 187.5,
    endY: 200,
  })
  console.log("✅ Swipe response:", swipe)

  // Screenshot
  console.log("📸 Capturing screenshot...")
  const screenshot = await doPost(`/device/${target.udid}/screenshot`)
  if (screenshot?.message) {
    const buffer = Buffer.from(screenshot.message, "base64")
    const filename = `unlocked-${target.udid}.png`
    fs.writeFileSync(filename, buffer)
    console.log(`🖼️ Screenshot saved: ${filename}`)
  }

  await browser.close()
  console.log("🏁 Done! iPhone should now be unlocked.")
}

main().catch((err) => console.error("❌ Error:", err))
