# Pomodoro Focus

แอปพลิเคชัน Desktop แบบ Open Source สำหรับจับเวลาการโฟกัส (Focus) และการพัก (Break) พัฒนาด้วย React, TypeScript, Tauri v2 และ SQLite รองรับการใช้งานแบบ Offline-First บนทั้ง Windows และ macOS พร้อมระบบติดตามความสม่ำเสมอด้วย Activity Heatmap และ Contribution Timeline สไตล์ GitHub

---

## ฟีเจอร์หลัก

- **ตั้งเวลา Focus และ Break ได้อย่างอิสระ**: ไม่จำกัดแค่ 25 นาที สามารถปรับเวลาได้ตามต้องการ โดยมีค่าเริ่มต้นตอนเปิดแอปครั้งแรกเป็น Focus 25 นาที และ Break 10 นาที
- **บันทึกการตั้งค่าใน SQLite**: ค่าเวลาและธีมที่ผู้ใช้ตั้งไว้จะถูกบันทึกแบบ Local ใน SQLite และโหลดกลับมาใช้งานอัตโนมัติในครั้งถัดไป
- **ตั้งชื่อหัวข้อก่อนเริ่มจับเวลา**: สามารถระบุชื่อกิจกรรมแต่ละรอบได้ เช่น "อ่านหนังสือ" เพื่อเก็บเป็นประวัติ
- **ควบคุมการจับเวลาครบถ้วน**: รองรับ Start, Pause/Resume, Reset และสลับโหมด Focus / Break โดยระบบจะนับเป็น 1 รอบเฉพาะเมื่อจับเวลา Focus ครบกำหนดเท่านั้น (กด Reset หรือหยุดกลางคันจะไม่นับรอบ)
- **Activity Heatmap และ Contribution Timeline**: แสดงตาราง Heatmap รายวันย้อนหลัง 52 สัปดาห์ และรายการประวัติกิจกรรมเรียงตามวันที่และเวลาเหมือน GitHub
- **แจ้งเตือนแบบ OS Native Push Notification**: แจ้งเตือนผ่านระบบของ Windows หรือ macOS เมื่อจับเวลา Focus หรือ Break ครบกำหนด
- **รองรับ Dark Theme และ Light Theme**: สามารถสลับธีมได้ทันทีจากแถบเมนูด้านข้าง

---

## เทคโนโลยีที่ใช้ (Tech Stack)

- **Frontend**: React 19, React Router v7, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Desktop Runtime**: Tauri v2
- **Database**: SQLite (`@tauri-apps/plugin-sql`) พร้อม `localStorage` fallback สำหรับโหมด Web Preview
- **Notification**: OS Native Notification (`@tauri-apps/plugin-notification`)
- **Testing & Linting**: Vitest, ESLint v9

---

## โครงสร้างโปรเจกต์ (Layered Architecture)

```text
src/
├── pages/         # หน้าหลักของแอป (TimerPage, ActivityPage)
├── template/      # โครงสร้าง Layout หลักและเมนูนำทาง (AppLayout)
├── components/    # UI Components ที่ใช้ซ้ำได้
├── hooks/         # State Management และ Business Logic
├── sqlite/        # ชั้นเชื่อมต่อฐานข้อมูล SQLite และ Repositories
└── helper/        # ฟังก์ชันคำนวณเวลา, Heatmap และ Notification
```

---

## สิ่งที่ต้องติดตั้งก่อนเริ่มต้น (Prerequisites)

- **Node.js** เวอร์ชัน 18 ขึ้นไป (พร้อม `npm`)
- **Rust และ Cargo** (จำเป็นสำหรับการรันและ Build เป็น Desktop Application ด้วย Tauri) — ติดตั้งได้ที่ [rustup.rs](https://rustup.rs/)

---

## วิธี Clone และติดตั้งไปทดลองใช้งาน

```bash
# 1. Clone โปรเจกต์
git clone https://github.com/bamboobong666/pomodoro-app.git
cd pomodoro-app

# 2. ติดตั้ง Dependencies
npm install
```

---

## คำสั่งสำหรับพัฒนา (Development)

```bash
# รันดูตัวอย่างบนเบราว์เซอร์ (ใช้ localStorage แทน SQLite)
npm run dev

# รันเป็น Desktop Application (ใช้งาน SQLite และ OS Notification จริง)
npm run tauri dev

# ตรวจสอบมาตรฐานโค้ดและโครงสร้าง Layered Architecture
npm run lint

# รัน Unit Tests ทั้งหมดด้วย Vitest
npm run test

# ตรวจสอบ TypeScript และ Build ฝั่ง Frontend
npm run build
```

---

## คำสั่ง Build สำหรับติดตั้งเป็น Desktop Application

การ Build ของ Tauri จะต้องรันบนระบบปฏิบัติการเป้าหมายโดยตรง

### Windows (สร้างไฟล์ `.msi` และ `.exe` NSIS Installer)

```bash
npm run tauri build -- --bundles msi,nsis
```

ไฟล์ติดตั้งจะถูกสร้างไว้ที่:
- `src-tauri/target/release/bundle/msi/`
- `src-tauri/target/release/bundle/nsis/`

### macOS (สร้างไฟล์ `.app` และ `.dmg`)

```bash
# Apple Silicon (M1 / M2 / M3 / M4)
npm run tauri build -- --target aarch64-apple-darwin

# Intel Mac
npm run tauri build -- --target x86_64-apple-darwin

# Universal Binary (รองรับทั้ง Intel และ Apple Silicon)
npm run tauri build -- --target universal-apple-darwin
```

ไฟล์ติดตั้งจะถูกสร้างไว้ที่:
- `src-tauri/target/release/bundle/macos/`
- `src-tauri/target/release/bundle/dmg/`

---

## Open Source & Contribution

โปรเจกต์นี้เปิดเป็น Open Source สามารถ Clone ไปทดลองใช้งาน ปรับแต่ง หรือต่อยอดได้ตามต้องการ หากพบปัญหาหรือต้องการเสนอฟีเจอร์เพิ่มเติม สามารถเปิด Issue หรือส่ง Pull Request ได้ทันที
