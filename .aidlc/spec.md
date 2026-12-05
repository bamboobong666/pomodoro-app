# Requirement and Design Specification: Pomodoro Focus & Break Desktop Application

- **Document**: `spec.md`
- **Date**: 05-12-2026
- **Author**: Ohm
- **Source Intent**: [intent-05-12-2026.md](file:///C:/Users/Ohm/Documents/pomodoro-app/.aidlc/intent/intent-05-12-2026.md)
- **UI Prototype**: [index.html](file:///C:/Users/Ohm/Documents/pomodoro-app/.aidlc/prototype/index.html)

---

## 1. Overview
เอกสารฉบับนี้กำหนดข้อกำหนดเชิงฟังก์ชัน (Functional Requirements), ข้อกำหนดเชิงคุณภาพ (Non-Functional Requirements), สถาปัตยกรรมซอฟต์แวร์ (Layered Architecture), โครงสร้างฐานข้อมูล SQLite และแนวทางการออกแบบ UI/UX สำหรับ **Pomodoro Focus & Break Desktop Application** ที่พัฒนาด้วย **ReactJS + React Router + TypeScript + Tauri Framework + SQLite**

---

## 2. Functional Requirements

| ID | Feature | Specification |
|---|---|---|
| **FR-01** | **Custom Focus & Break Timer** | ผู้ใช้สามารถกำหนดเวลา Focus และ Break ได้เองอย่างอิสระ (ไม่จำกัดแค่ 25 นาที) โดยค่าเริ่มต้น (Default) ตอนเปิดแอปครั้งแรกคือ **Focus 25 นาที** และ **Break 10 นาที** |
| **FR-02** | **SQLite Settings Persistence** | บันทึกค่าเวลาที่ผู้ใช้ตั้งเอง (Focus / Break) และค่า Theme (`dark` / `light`) ลงใน SQLite และโหลดกลับมาใช้งานอัตโนมัติทุกครั้งที่เปิดแอป |
| **FR-03** | **Session Title Tagging** | ก่อนเริ่มจับเวลา ผู้ใช้สามารถตั้งชื่อหัวข้อของรอบนั้นได้ (เช่น `"อ่านหนังสือ"`) และบันทึกชื่อนี้ควบคู่กับประวัติรอบใน SQLite |
| **FR-04** | **Timer Controls & Round Rule** | รองรับปุ่ม **Start**, **Pause / Resume**, และ **Reset** พร้อมสลับโหมด `Focus` / `Break` ได้ **กฎการนับรอบ**: หากผู้ใช้กด Reset หรือหยุดกลางคันก่อนครบเวลา **จะไม่นับเป็น 1 รอบ** |
| **FR-05** | **Session History & Loop Counter** | เมื่อจับเวลา Focus ครบตามกำหนด ระบบจะนับเป็น **1 รอบ** และบันทึกลงตาราง `pomodoro_sessions` ใน SQLite พร้อมชื่อหัวข้อ, ระยะเวลา, วันที่ (`YYYY-MM-DD`), และเวลาที่เสร็จสิ้น |
| **FR-06** | **OS Native Push Notification** | เมื่อจับเวลา Focus หรือ Break ครบกำหนด ระบบจะส่ง **Native Push Notification** ของระบบปฏิบัติการ (Windows / macOS) ผ่าน `@tauri-apps/plugin-notification` |
| **FR-07** | **GitHub-style Activity Heatmap & Contribution Timeline** | แสดง **Activity Heatmap** รายวันย้อนหลัง 52 สัปดาห์ (5 ระดับสีตามจำนวนรอบต่อวัน) และ **Contribution Activity Timeline** แสดงรายการกิจกรรมที่ทำสำเร็จเรียงตามวันที่และเวลาล่าสุด |
| **FR-08** | **Dark & Light Theme** | รองรับการสลับธีมระหว่าง **Dark Mode** และ **Light Mode** ได้ทันทีจาก Sidebar โดยสีของ Heatmap และ UI ทั้งหมดจะปรับตามธีมอัตโนมัติ |

---

## 3. Non-Functional Requirements

- **Offline-First & Local Storage**: ข้อมูลทั้งหมดเก็บไว้ในเครื่องผู้ใช้ผ่าน SQLite ไม่ต้องพึ่งพาอินเทอร์เน็ตหรือ Backend Server
- **Cross-Platform Desktop**: รองรับการทำงานบน **Windows** และ **macOS** ผ่าน Tauri Framework
- **Timer Accuracy**: ใช้ timestamp delta หรือ interval ที่แม่นยำ พร้อมแสดงตัวเลขแบบ `tabular-nums` ไม่ให้ Layout ขยับขณะนับถอยหลัง
- **Maintainability**: แยกความรับผิดชอบของโค้ดอย่างชัดเจนตาม Layered Architecture

---

## 4. Software Architecture (Layered Architecture)

ใช้โครงสร้างแบบ **Technical Layer (Layered Architecture)** ภายใต้ `src/`:

```text
src/
├── pages/         # Route-level screens (TimerPage, ActivityPage)
├── template/      # Shared application layouts (AppLayout with Sidebar & Router Outlet)
├── components/    # Reusable UI components (TimerDisplay, TimerControls, ActivityHeatmap, etc.)
├── hooks/         # State management & business logic (usePomodoroTimer, useTimerSettings, useActivityData, useTheme)
├── sqlite/        # Data Access Layer (db.ts, settingsRepository.ts, sessionRepository.ts)
└── helper/        # Pure utility functions (timeHelper.ts, heatmapHelper.ts, notificationHelper.ts)
```

### Tech Stack & Tauri Plugins
- **Frontend**: ReactJS, React Router (`react-router-dom`), TypeScript, Vite, Tailwind CSS
- **Desktop Framework**: Tauri v2 (`src-tauri/`)
- **Tauri Plugins**:
  - `@tauri-apps/plugin-sql` (`features = ["sqlite"]`) — จัดการฐานข้อมูล SQLite
  - `@tauri-apps/plugin-notification` — ส่ง Windows / macOS Push Notification

---

## 5. Database Design (SQLite)

ไฟล์ฐานข้อมูล: `sqlite:pomodoro.db`

```sql
-- เก็บค่าตั้งเวลาและธีมของผู้ใช้ (1 row, id = 1)
CREATE TABLE IF NOT EXISTS timer_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    focus_minutes INTEGER NOT NULL DEFAULT 25,
    break_minutes INTEGER NOT NULL DEFAULT 10,
    theme TEXT NOT NULL DEFAULT 'dark',
    updated_at TEXT NOT NULL
);

-- เก็บประวัติรอบที่ทำสำเร็จ (นับเฉพาะรอบที่ครบเวลา)
CREATE TABLE IF NOT EXISTS pomodoro_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    mode TEXT NOT NULL CHECK (mode IN ('focus', 'break')),
    duration_minutes INTEGER NOT NULL,
    completed_rounds INTEGER NOT NULL DEFAULT 1,
    date_key TEXT NOT NULL,      -- รูปแบบ YYYY-MM-DD (Local Timezone)
    completed_at TEXT NOT NULL   -- ISO 8601 Timestamp
);

CREATE INDEX IF NOT EXISTS idx_sessions_date_key ON pomodoro_sessions(date_key);
```

---

## 6. UI/UX & Design System Specification

อ้างอิงจาก Prototype ที่ [.aidlc/prototype/index.html](file:///C:/Users/Ohm/Documents/pomodoro-app/.aidlc/prototype/index.html)

### 6.1 Layout Structure
- **Left Sidebar (240px)**: Brand header, Navigation (`Timer`, `Activity & Heatmap`), และปุ่มสลับ `Dark / Light Theme`
- **Main Content Area**:
  - **Timer Page (`/`)**: 2-column grid — ฝั่งซ้ายเป็น Timer Card (Mode Tabs, Session Title Input, SVG Progress Ring, Controls), ฝั่งขวาเป็น Timer Settings Card
  - **Activity Page (`/activity`)**: แถบสถิติ 3 การ์ด (`Total Completed Rounds`, `Total Focus Time`, `Current Streak`), การ์ด `Activity Heatmap (52 Weeks)`, และการ์ด `Contribution Activity Timeline`

### 6.2 Typography & Iconography
- **UI & Thai/English Text**: `'Plus Jakarta Sans'`, `'IBM Plex Sans Thai'`, sans-serif
- **Timer Digits & Stats**: `'JetBrains Mono'`, monospace (`font-variant-numeric: tabular-nums`)
- **Icons**: ใช้ **Lucide Icons (`lucide-react`)** แทนการใช้ Emoji ทั้งหมดใน Desktop Application เพื่อให้สไตล์สม่ำเสมอและคมชัดบนทุกแพลตฟอร์ม

### 6.3 Color Tokens

| Token | Light Theme | Dark Theme | Usage |
|---|---|---|---|
| `--bg-app` | `#f6f8fa` | `#0d1117` | พื้นหลังหลักของแอป |
| `--bg-card` | `#ffffff` | `#161b22` | การ์ดและ Sidebar |
| `--text-primary` | `#1f2328` | `#e6edf3` | ข้อความหลัก |
| `--accent-focus` | `#e5484d` | `#f85149` | สีโหมด Focus |
| `--accent-break` | `#1a7f37` | `#3fb950` | สีโหมด Break |
| `--heat-0`..`--heat-4` | `#ebedf0` → `#216e39` | `#161b22` → `#39d353` | ระดับสี GitHub Heatmap |

---

## 7. Verification & Acceptance Criteria
1. เปิดแอปครั้งแรกแสดง Focus `25:00` และ Break `10:00`
2. เปลี่ยนค่าเวลาแล้วปิด-เปิดแอปใหม่ ค่าเวลาที่ตั้งไว้ยังคงอยู่ (โหลดจาก SQLite)
3. ตั้งชื่อกิจกรรม (เช่น `"อ่านหนังสือ"`) และจับเวลาจนครบ -> บันทึก 1 รอบลง SQLite, แสดง Push Notification บน OS, และปรากฏใน Activity Heatmap + Contribution Timeline
4. กด Pause / Resume ทำงานต่อเนื่องได้ และเมื่อกด Reset ก่อนครบเวลา **ต้องไม่บันทึกเป็น 1 รอบ**
5. สลับ Dark / Light Theme ได้สมบูรณ์ทั้งหน้า Timer และ Activity
