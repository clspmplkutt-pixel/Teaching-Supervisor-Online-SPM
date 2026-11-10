# LMSS Web (React)

## เริ่มใช้งาน

```bash
npm install
cp .env.example .env    # แล้วใส่ค่า Supabase ของโครงการ
npm run dev             # http://localhost:5174
```

## คำสั่ง

| คำสั่ง | ทำอะไร |
|---|---|
| `npm run dev` | รันเครื่องพัฒนาที่พอร์ต 5174 |
| `npm run build` | สร้างไฟล์สำหรับขึ้นระบบใน `dist/` |
| `npm run lint` | ตรวจโค้ดด้วย ESLint |
| `npm test` | รัน test ของ `src/utils` (ใช้ตัวรัน test ในตัวของ Node ไม่ต้องติดตั้งเพิ่ม) |

## โหมด demo

ตั้ง `VITE_DEMO_MODE=true` เพื่อเปิดแอปโดยไม่ต่อฐานข้อมูล ล็อกอินด้วยชื่อและรหัสผ่านอะไรก็ได้ แล้วเลือกบทบาทจากช่อง "ระดับสิทธิ์การใช้งาน"

```bash
VITE_DEMO_MODE=true npm run dev
```

ข้อจำกัด: ไม่มีข้อมูล ทุกหน้าจะแสดงสถานะว่างหรือ "เชื่อมต่อระบบไม่ได้" และการล็อกอินหายเมื่อโหลดหน้าใหม่ ใช้ดูโครงหน้า สี และสถานะข้อผิดพลาดได้ แต่ใช้ดูหน้าที่มีข้อมูลไม่ได้

## ตัวแปรสภาพแวดล้อม

ดูรายการใน `.env.example`: ที่อยู่และ anon key ของ Supabase, ปลายทางอัปโหลด Google Drive และ `VITE_DEMO_MODE`

## โครงสร้าง

```
src/pages/        หน้าจอ (หนึ่งไฟล์ต่อหนึ่ง route ใน App.jsx)
src/components/   ส่วนประกอบที่ใช้ร่วมกัน
src/layouts/      โครงหน้าเมื่อเข้าสู่ระบบแล้ว (หัว แถบข้าง แถบล่าง)
src/contexts/     การยืนยันตัวตนและการแจ้งเตือน
src/hooks/        การดึงข้อมูลที่ใช้ซ้ำ
src/utils/        ฟังก์ชันล้วน (วันที่ไทย เลขบัตร คะแนน ข้อความข้อผิดพลาด)
src/config/       เมนูและสิทธิ์ตามบทบาท
api/              ฟังก์ชันฝั่งเซิร์ฟเวอร์ (LINE)
tests/            test ของ utils
public/include/css/main.css   token สี ตัวอักษร และรูปแบบกลางของระบบ
```

## ข้อตกลงในการเขียนหน้าใหม่

- **สี:** ใช้ class ของ Bootstrap (`btn-primary`, `text-success`, `text-muted`) หรือตัวแปร `--lmss-*` ไม่เขียนรหัสสีใน JSX
- **โหลดข้อมูลไม่สำเร็จ:** แสดง `<LoadError message={toThaiError(err)} onRetry={...} />` ไม่แสดงเลขศูนย์ ไม่ใช้กล่อง modal และไม่แสดง `err.message` ตรง ๆ
- **ตรวจผลจาก Supabase ทุกครั้ง:** `if (error) throw error` หรือ `throwIfAnyError([...])`
- **ไม่มีโปรไฟล์ผู้ใช้:** ใช้ `<ProfileMissing />`
- **ไม่มีข้อมูล:** ใช้ `<EmptyState />` พร้อมปุ่มให้ทำขั้นต่อไป
- **ปุ่มเมนูแถบข้าง:** ควบคุมจาก `Header.jsx` ที่เดียว ห้ามใส่ `data-widget="pushmenu"`

แนวทางเต็มอยู่ที่ [`../docs/lmss-ux-ui-roadmap.md`](../docs/lmss-ux-ui-roadmap.md)
