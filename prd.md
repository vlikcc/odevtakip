# Ödev Takip Sistemi — PRD (MVP + V1)

> Amaç: Öğretmenin verdiği ödevi **öğrenci ve velinin aynı anda, hatasız ve zamanında** görmesini; öğrencinin “tamamlandı” bildirimi yapmasını, velinin “gördüm/onayladım” tepkisini ve öğretmenin anlık ilerleme takibini sağlayan sade, hızlı ve güvenilir bir web uygulaması.

---

## 1) İş Hedefleri & Başarı Kriterleri

- **Hedef kitle:** K12 öğretmenleri, öğrencileri ve velileri.
- **Başarı Kriterleri (MVP lansmandan 60 gün sonra):**
  - Haftalık aktif öğretmen oranı ≥ %50
  - Verilen ödevlerin ≥ %90’ı 1 dakika içinde öğrenci/velinin panelinde görünür.
  - Öğrenci “tamamlandı” işaretleme oranı ≥ %70
  - Veli “gördüm” işaretleme oranı ≥ %60
  - Kritik hata (P0) sayısı = 0

---

## 2) Kapsam

### MVP Kapsam İçi
- Roller: **Öğretmen, Öğrenci, Veli**
- Kimliklendirme: E-posta + şifre (parola sıfırlama dahil)
- **Öğretmen**:
  - Sınıf/Grup oluşturma
  - Öğrenci ekleme (tek tek / CSV)
  - Veli ekleme ve öğrenci-veli eşleştirme (1 öğrenciye çoklu veli olabilir)
  - Ödev oluşturma (başlık, açıklama, konu, sınıf/öğrenci hedefi, teslim tarihi, ek dosya/link)
  - Ödev listesi & durum raporu (tamamlandı/g gecikti)
- **Öğrenci**:
  - Ödev kutucuğu/akış
  - “Tamamlandı” işaretleme, metin/görsel dosya ekleme (ödev teslimi)
- **Veli**:
  - Çocuğunun ödev akışı
  - “Gördüm” / “Onaylıyorum” işareti
- Bildirimler: E-posta ile ödev bildirimi (oluşturma, hatırlatma)
- Basit raporlar: Öğretmen için ödev bazlı durum yüzdeleri
- Dil: Türkçe (i18n altyapısı hazır)
- Tema: **Beyaz ve sade** (erişilebilir kontrast)

### V1+ (MVP Sonrası)
- Google/Apple ile giriş
- Yinelenen (tekrarlayan) ödevler
- Takvim (iCal dışa aktarma)
- WhatsApp/SMS hatırlatma entegrasyonu
- Puan/Rubrik ve notlandırma
- Çoklu öğretmenli okul hesabı & yöneticisi
- Mobil bildirim (PWA Push)
- Gelişmiş raporlar ve PDF çıktılar

### Kapsam Dışı (şimdilik)
- Canlı sohbet / DM
- Otomatik plajyarlık kontrolü
- Tam ölçekte LMS (not defteri, sınav modülü)

---

## 3) Roller & Yetkiler

| Yetki / İşlem              | Öğretmen | Öğrenci | Veli |
|---------------------------|:--------:|:------:|:----:|
| Kayıt/Giriş               |    ✓     |   ✓    |  ✓   |
| Sınıf/Grup oluşturma      |    ✓     |        |      |
| Öğrenci ekleme            |    ✓     |        |      |
| Veli ekleme               |    ✓     |        |      |
| Öğrenci-Veli eşleştirme   |    ✓     |        |      |
| Ödev oluşturma/düzenleme  |    ✓     |        |      |
| Ödev görüntüleme          |    ✓     |   ✓    |  ✓   |
| Tamamlandı işaretleme     |          |   ✓    |      |
| “Gördüm” işareti          |          |        |  ✓   |
| Rapor & durum ekranı      |    ✓     |        |      |

---

## 4) Kullanıcı Senaryoları (User Stories) & Kabul Kriterleri

1. **Öğretmen olarak bir sınıf oluşturmak istiyorum**  
   - *Kabul:* “Sınıf oluştur” formu: Ad, seviye, açıklama. Kaydettiğim anda listemde görünür.

2. **Öğretmen olarak öğrenci ve velileri eklemek istiyorum**  
   - *Kabul:* Tek tek ve CSV ile ekleme; öğrenciye ≥1 veli bağlanabilir; aynı veli birden çok öğrenciye bağlanabilir.

3. **Öğretmen olarak ödev oluşturmak istiyorum**  
   - *Kabul:* Zorunlu alanlar: başlık, hedef (sınıf veya seçili öğrenciler), teslim tarihi. Kaydedince hedef kullanıcıların panellerinde ≤1 dk içinde listelenir; e-posta bildirimi gider.

4. **Öğrenci olarak ödevi tamamlandı işaretlemek ve dosya yüklemek istiyorum**  
   - *Kabul:* 20MB’a kadar dosya(lar) eklenebilir (jpg/png/pdf). İşaretleyince öğretmen ekranında durum “Tamamlandı” olur.

5. **Veli olarak çocuğumun ödevlerini görüp “gördüm” demek istiyorum**  
   - *Kabul:* Veli panelinde çocuk bazlı akış; tek tıkla “Gördüm” kaydı, öğretmen raporuna yansır.

6. **Öğretmen olarak durum raporu görmek istiyorum**  
   - *Kabul:* Ödev kartında: Tamamlandı %, Geciken öğrenci listesi, “Hatırlat” butonu (e-posta).

---

## 5) Bilgi Mimarisi & Veri Modeli (MVP)

**Önerilen Tablolar**
- `users` (id, role: teacher/student/parent, name, email [uniq], phone?, password_hash, status, created_at)
- `teachers` (id, user_id)
- `students` (id, user_id, grade_level)
- `parents` (id, user_id)
- `classes` (id, teacher_id, name, grade_level, description)
- `enrollments` (class_id, student_id) — PK (class_id, student_id)
- `student_parents` (student_id, parent_id, relationship) — PK (student_id, parent_id)
- `assignments` (id, creator_teacher_id, class_id NULLABLE, title, body_md, subject, due_at, attachments_json, visibility_scope ENUM[class,selected_students])
- `assignment_targets` (assignment_id, student_id) — PK (assignment_id, student_id)
- `submissions` (id, assignment_id, student_id, status ENUM[pending,submitted], submitted_at, text_md, attachments_json)
- `parent_acks` (assignment_id, parent_id, ack_at)
- `notifications` (id, user_id, type, payload_json, sent_at, status)
- `audit_logs` (id, actor_user_id, action, target, meta_json, created_at)

**Temel İndeksler**
- `users.email` unique
- `assignments.class_id`, `assignment_targets.student_id`
- `submissions.assignment_id, student_id`
- `parent_acks.assignment_id, parent_id`

**Basit Şema (PostgreSQL taslağı)**
```sql
CREATE TYPE submission_status AS ENUM ('pending','submitted');

CREATE TABLE users (
  id BIGSERIAL PRIMARY KEY,
  role TEXT CHECK (role IN ('teacher','student','parent')) NOT NULL,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  password_hash TEXT NOT NULL,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE teachers (id BIGSERIAL PRIMARY KEY, user_id BIGINT REFERENCES users(id) UNIQUE);
CREATE TABLE students (id BIGSERIAL PRIMARY KEY, user_id BIGINT REFERENCES users(id) UNIQUE, grade_level TEXT);
CREATE TABLE parents  (id BIGSERIAL PRIMARY KEY, user_id BIGINT REFERENCES users(id) UNIQUE);

CREATE TABLE classes (
  id BIGSERIAL PRIMARY KEY,
  teacher_id BIGINT REFERENCES teachers(id) NOT NULL,
  name TEXT NOT NULL,
  grade_level TEXT,
  description TEXT
);

CREATE TABLE enrollments (
  class_id BIGINT REFERENCES classes(id) ON DELETE CASCADE,
  student_id BIGINT REFERENCES students(id) ON DELETE CASCADE,
  PRIMARY KEY (class_id, student_id)
);

CREATE TABLE student_parents (
  student_id BIGINT REFERENCES students(id) ON DELETE CASCADE,
  parent_id BIGINT REFERENCES parents(id) ON DELETE CASCADE,
  relationship TEXT,
  PRIMARY KEY (student_id, parent_id)
);

CREATE TABLE assignments (
  id BIGSERIAL PRIMARY KEY,
  creator_teacher_id BIGINT REFERENCES teachers(id) NOT NULL,
  class_id BIGINT REFERENCES classes(id),
  title TEXT NOT NULL,
  body_md TEXT,
  subject TEXT,
  due_at TIMESTAMPTZ NOT NULL,
  visibility_scope TEXT CHECK (visibility_scope IN ('class','selected_students')) NOT NULL,
  attachments_json JSONB DEFAULT '[]'::jsonb
);

CREATE TABLE assignment_targets (
  assignment_id BIGINT REFERENCES assignments(id) ON DELETE CASCADE,
  student_id BIGINT REFERENCES students(id) ON DELETE CASCADE,
  PRIMARY KEY (assignment_id, student_id)
);

CREATE TABLE submissions (
  id BIGSERIAL PRIMARY KEY,
  assignment_id BIGINT REFERENCES assignments(id) ON DELETE CASCADE,
  student_id BIGINT REFERENCES students(id) ON DELETE CASCADE,
  status submission_status DEFAULT 'pending',
  submitted_at TIMESTAMPTZ,
  text_md TEXT,
  attachments_json JSONB DEFAULT '[]'::jsonb
);

CREATE TABLE parent_acks (
  assignment_id BIGINT REFERENCES assignments(id) ON DELETE CASCADE,
  parent_id BIGINT REFERENCES parents(id) ON DELETE CASCADE,
  ack_at TIMESTAMPTZ DEFAULT now(),
  PRIMARY KEY (assignment_id, parent_id)
);
