// loginInstagram_multi_v16based_fixed.ts
// 🚀 GADS Automation: Unlock → Swipe → Spotlight → Instagram Multi-account Login (TypeScript fixed)

import fs from "fs"
import path from "path"
import fetch from "node-fetch"
import { chromium } from "playwright"

interface GadsAuthResponse {
  access_token: string
  expires_in?: number
  token_type?: string
  role?: string
  username?: string
}

interface GadsScreenshotResponse {
  message: string
}

interface GadsDevice {
  name: string
  udid: string
  available: boolean
}

interface InstagramAccount {
  username: string
  password: string
}

const TARGET = process.argv[2] || "00008030-00012C64362B402E"
const API_URL = "https://gads.1clickcontent.de"
const USERNAME = "admin"
const PASSWORD = "Xmp8vz25!"
const HEADLESS = false

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms))

async function doPost<T = unknown>(endpoint: string, body?: object, token?: string): Promise<T> {
  const res = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) {
    const txt = await res.text()
    throw new Error(`❌ Request failed ${res.status} at ${endpoint}: ${txt}`)
  }
  return (await res.json()) as T
}

async function main() {
  console.log("🔐 Authenticating to GADS API...")
  const authRes = await doPost<GadsAuthResponse>("/authenticate", { username: USERNAME, password: PASSWORD })
  const token = authRes.access_token
  if (!token) throw new Error("❌ Auth failed — no token returned")
  console.log("✅ Auth success (API)")

  // Load accounts.json
  if (!fs.existsSync("accounts.json")) throw new Error("accounts.json not found")
  const accounts: InstagramAccount[] = JSON.parse(fs.readFileSync("accounts.json", "utf-8"))

  const runId = new Date().toISOString().replace(/[:.]/g, "-")
  const folder = path.join("screenshots", `${TARGET}-${runId}`)
  fs.mkdirSync(folder, { recursive: true })

  const browser = await chromium.launch({ headless: HEADLESS, slowMo: 120 })
  const page = await browser.newPage()

  console.log("🌍 Logging into GADS Web UI...")
  await page.goto(`${API_URL}/`, { waitUntil: "networkidle" })
  await page.waitForSelector("form", { timeout: 20000 })
  await page.getByLabel("Username").fill(USERNAME)
  await page.getByLabel("Password").fill(PASSWORD)
  await Promise.all([
    page.waitForNavigation({ waitUntil: "domcontentloaded" }),
    page.getByRole("button", { name: /log in/i }).click(),
  ])
  console.log("✅ Logged in successfully")

  await delay(2500)
  await page.goto(`${API_URL}/devices`, { waitUntil: "domcontentloaded" })
  await page.waitForSelector("#devices-container .device-box", { timeout: 60000 })
  console.log("📱 Device list detected!")

  const devices = await page.$$eval(".device-box", (boxes) =>
    boxes.map((box) => {
      const texts = Array.from(box.querySelectorAll("ul li span")).map(
        (el) => el.textContent?.trim() || ""
      )
      const udid = texts.find((t) => t.match(/[0-9A-Fa-f-]{24,}/)) || "N/A"
      const name = texts.find((t) => t.includes("iPhone")) || "Unknown"
      const available = box.textContent?.includes("Available") || false
      return { name, udid, available }
    })
  ) as GadsDevice[]

  console.table(devices)
  const target = devices.find((d) => d.udid.includes(TARGET))
  if (!target) throw new Error(`❌ Device ${TARGET} not found`)

  console.log(`🖱️ Using ${target.name} (${target.udid})...`)
  await page.locator(".device-box", { hasText: target.udid }).locator("button.device-buttons").click()
  await delay(2500)

  console.log("🔓 Unlocking device...")
  await doPost(`/device/${target.udid}/unlock`, {}, token)
  await delay(1000)

  console.log("🏠 Going to Home screen...")
  await doPost(`/device/${target.udid}/home`, {}, token)
  await delay(1000)

  console.log("➡️ Swiping to last home page (3x)...")
  for (let i = 1; i <= 3; i++) {
    console.log(`↔️ Swipe ${i}/3...`)
    await doPost(`/device/${target.udid}/swipe`, {
      x: 325.5490895438333,
      y: 507.18356955134226,
      endX: 110.18584569175898,
      endY: 507.18356955134226,
    }, token)
    await delay(1000)
  }

  console.log("⏳ Waiting 5s before opening Spotlight...")
  await delay(5000)

  console.log("🔍 Opening Spotlight bar...")
  await doPost(`/device/${target.udid}/tap`, { x: 262.9434954007885, y: 42.65006100994932 }, token)
  await delay(5000)

  console.log("⌨️ Typing 'instagram'...")
  await doPost(`/device/${target.udid}/typeText`, { text: "instagram" }, token)
  await delay(5000)

  console.log("👆 Launching Instagram from Spotlight results...")
  await doPost(`/device/${target.udid}/tap`, { x: 179.05199924910835, y: 126.54155716162946 }, token)
  await delay(7000)

  for (const acc of accounts) {
    console.log(`\n👤 Logging in for account: ${acc.username}`)

    // Prevent screen if stuck or OTP screen
    await doPost(`/device/${target.udid}/tap`, { x: 24.389041361349726, y: 49.84944949140043 }, token)
    await delay(1000)
    await doPost(`/device/${target.udid}/tap`, { x: 24.389041361349726, y: 49.84944949140043 }, token)
    await delay(2000)

    console.log("👆 Tap 'Ich habe schon ein Konto'...")
    await doPost(`/device/${target.udid}/tap`, { x: 137.60797334003885, y: 586.6063569378136 }, token)
    await delay(4000)

    console.log("👤 Typing username...")
    await doPost(`/device/${target.udid}/tap`, { x: 216.11745171942184, y: 268.84957339178453 }, token)
    await delay(400)
    await doPost(`/device/${target.udid}/typeText`, { text: acc.username }, token)
    console.log("⏳ Waiting 4s before password input...")
    await delay(4000)

    console.log("🔒 Tapping password field...")
    await doPost(`/device/${target.udid}/tap`, { x: 269.4212554612135, y: 343.2269739617263 }, token)
    await delay(4000)

    console.log("🔑 Typing password text...")
    await doPost(`/device/${target.udid}/typeText`, { text: acc.password }, token)
    await delay(1200)

    console.log("👁️ Showing password text (eye icon)...")
    await doPost(`/device/${target.udid}/tap`, { x: 319.4193969554521, y: 281.65901460105226 }, token)
    await delay(5000)

    console.log("➡️ Clicking 'Anmelden' (Login) button...")
    await doPost(`/device/${target.udid}/tap`, { x: 245.45520416645442, y: 321.74016935263205 }, token)
    await delay(12000)

    console.log("📸 Taking screenshot for this account...")
    const ss = await doPost<GadsScreenshotResponse>(`/device/${target.udid}/screenshot`, {}, token)
    if (ss && ss.message) {
      const file = path.join(folder, `instagram-${acc.username}.png`)
      fs.writeFileSync(file, Buffer.from(ss.message, "base64"))
      console.log(`🖼️ Screenshot saved: ${file}`)
    }

    // Prevent twice (back to login form)
    console.log("⛔ Prevent back twice to reset to login screen...")
    await doPost(`/device/${target.udid}/tap`, { x: 24.389041361349726, y: 49.84944949140043 }, token)
    await delay(1500)
    await doPost(`/device/${target.udid}/tap`, { x: 24.389041361349726, y: 49.84944949140043 }, token)
    await delay(2500)
  }

  console.log("🏁 Done — all Instagram accounts processed!")
  await browser.close()
}

main().catch((err) => console.error("❌ Error:", err))
