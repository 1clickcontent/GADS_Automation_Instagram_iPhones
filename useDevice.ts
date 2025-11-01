import { chromium } from "playwright"
import fs from "fs"

const TARGET = process.argv[2] || "00008030-00012C64362B402E"

async function main() {
  console.log(`🔗 Opening GADS /devices for target: ${TARGET}`)

  if (!fs.existsSync("auth.json")) {
    throw new Error("❌ auth.json not found! Jalankan dulu autoLoginGads.ts")
  }

  const browser = await chromium.launch({ headless: false })
  const context = await browser.newContext({
    storageState: "auth.json",
  })
  const page = await context.newPage()

  console.log("🌐 Navigating to GADS homepage first...")
  await page.goto("https://gads.1clickcontent.de", { waitUntil: "domcontentloaded" })
  await page.waitForTimeout(3000)

  console.log("✅ Session aktif, lanjut ke /devices ...")
  await page.goto("https://gads.1clickcontent.de/devices", { waitUntil: "domcontentloaded" })
  await page.waitForTimeout(4000)

  console.log("⏳ Waiting for devices to render...")
  await page.waitForSelector("#devices-container .device-box", { timeout: 60000 })
  console.log("📱 Device list detected!")

  // ✅ Ambil semua device dengan parsing lebih presisi
  const devices = await page.$$eval(".device-box", (boxes) =>
    boxes.map((box) => {
      const texts = Array.from(
        box.querySelectorAll("ul li span.MuiTypography-root")
      ).map((el) => el.textContent?.trim() || "")

      const name = texts.find((t) => t.includes("iPhone") || t.includes("Q")) || "Unknown"
      const udid = texts.find((t) => t.match(/[0-9A-Fa-f-]{24,}/)) || "N/A"
      const available =
        box.querySelector(".available-status")?.textContent?.includes("Available") || false

      return { name, udid, available }
    })
  )

  console.log("📋 Found devices:")
  console.table(devices)

  const target = devices.find(
    (d) => d.udid.includes(TARGET) || d.name.includes(TARGET)
  )

  if (!target) {
    console.error(`❌ Device "${TARGET}" not found!`)
    await browser.close()
    return
  }

  if (!target.available) {
    console.warn(`⚠️ Device "${target.name}" is not available.`)
    await browser.close()
    return
  }

  console.log(`🖱️ Clicking “Use” on ${target.name} (${target.udid})...`)
  const deviceBox = page.locator(".device-box", { hasText: target.udid })
  await deviceBox.locator("button.device-buttons").click()

  await page.waitForTimeout(4000)
  await page.screenshot({ path: `device-${target.name}.png`, fullPage: true })
  console.log(`📸 Screenshot saved: device-${target.name}.png`)
  console.log("🏁 Done!")

  await browser.close()
}

main().catch((err) => console.error("❌ Error:", err))
