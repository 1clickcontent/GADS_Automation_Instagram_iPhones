# 🤖 GADS Instagram Automation

Automated control for iOS devices connected via [GADS (GitHub Automation Device Server)](https://github.com/shamanec/GADS).  
This script unlocks an iPhone, swipes through the home pages, opens Spotlight, launches Instagram,  
and logs in automatically using a given username and password — all via the GADS HTTP API.

---

## 🚀 Features

- 🔐 Automatic authentication to GADS admin panel  
- 📱 Unlock and control iPhone device remotely  
- ⬆️ Swipe multiple times to reach the last home page  
- 🔎 Open Spotlight search bar  
- 📸 Launch Instagram and take a screenshot  
- ⌨️ Automatically fill username & password and press login  
- 🕒 Realistic timing with delay between actions  
- 🧠 Fully typed in TypeScript for safer automation  

---

## 📦 Requirements

- Node.js v18+  
- pnpm / npm  
- GADS running and accessible at your chosen domain or IP  
- A connected iPhone device registered in GADS  
- [Playwright](https://playwright.dev) installed  
```bash
  npx playwright install chromium
```

---

## ⚙️ Setup

1. Clone or copy this repository.

2. Install dependencies:

   ```bash
   pnpm add playwright node-fetch
   ```

3. (Optional) Install Playwright browsers if not yet installed:

   ```bash
   pnpm dlx playwright install chromium
   ```

4. Create your working folder structure:

   ```
   /automation-gads
   ├── login-instagram-single.ts
   ├── login-instagram-multi.ts
   ├── package.json
   └── screenshots/
   ```

5. Make sure GADS is running and accessible via:

   ```
   https://gads.website.com
   ```

---

## 🧑‍💻 Usage

Run the automation with single account:

```bash
pnpm dlx tsx login-instagram-single.ts <DEVICE_UDID>
```

Example:

```bash
pnpm dlx tsx login-instagram-single.ts 00008030-00012ABCD09876EFG
```

---

Run the automation with multiple account:

```bash
pnpm dlx tsx login-instagram-multi.ts <DEVICE_UDID>
```

Example:

```bash
pnpm dlx tsx login-instagram-multi.ts 00008030-00012ABCD09876EFG
```

Make sure have accounts.json file in the same directory with the following structure:

```json
[
  {
    "username": "ig_user_1",
    "password": "ig_password_1"
  },
  {
    "username": "ig_user_2",
    "password": "ig_password_2"
  }
]
```

---

This will:

1. Log in to your GADS instance as `admin`
2. Unlock the selected device
3. Navigate to the home screen
4. Swipe across pages
5. Open Spotlight
6. Type "Instagram"
7. Launch Instagram
8. Log in using the credentials provided in the script
9. Take a screenshot and save it in `screenshots/<device>-<timestamp>/`

---

## 🧩 Script Configuration

| Variable   | Description                  | Example                           |
| ---------- | ---------------------------- | --------------------------------- |
| `TARGET`   | Target iPhone UDID           | `"00008030-00012ABCD09876EFG"`     |
| `API_URL`  | Base URL of your GADS server | `"https://gads.domain.com"` |
| `USERNAME` | GADS admin username          | `"admin"`                         |
| `PASSWORD` | GADS admin password          | `"password"`                     |
| `IG_USER`  | Instagram username           | `"ig_user"`                    |
| `IG_PASS`  | Instagram password           | `"ig_password"`                    |
| `HEADLESS` | Show or hide Chromium        | `false`                           |

---

## 🧠 Notes

* The automation relies on specific screen coordinates.
  These may need adjustments if device resolution changes.
* Each action has a delay to mimic natural human use.
* Screenshots are stored in:

  ```
  screenshots/<device>-<timestamp>/
  ```

---

## 🧾 Example Output

```
🔐 Authenticating to GADS API...
✅ Auth success (API)
🌍 Logging into GADS Web UI...
✅ Logged in successfully
📱 Device list detected!
🔓 Unlocking device...
➡️ Swiping to last home page (3x)...
🔍 Opening Spotlight bar...
⌨️ Typing 'instagram'...
👆 Launching Instagram...
👤 Typing username...
🔑 Typing password...
➡️ Clicking 'Anmelden' (Login) button...
📸 Screenshot saved: screenshots/instagram-login-result-00008030-00012C64362B402E.png
🏁 Done — Instagram login flow completed successfully!
```

---

## 🧰 Troubleshooting

| Problem                        | Solution                                                            |
| ------------------------------ | ------------------------------------------------------------------- |
| `page.waitForSelector` Timeout | GADS UI may have changed — increase delay or verify login selectors |
| `Device not available`         | Use another connected device or ensure it's idle                    |
| Screenshot empty               | Try longer delays before taking screenshot                          |
| No Chromium window             | Set `HEADLESS = false`                                              |

---

## 🏁 Author

**Ahmad Shaleh Kurniawan**
Full Stack Developer | Automation Enthusiast
📧 [ahmadsaleh2409@gmail.com](mailto:ahmadsaleh2409@gmail.com)
💻 Passionate about web automation, mobile systems, and intelligent scripting.

---