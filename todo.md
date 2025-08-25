
---

```markdown
# Ödev Takip Sistemi — TODO.md

> Etiketler: [MVP], [V1], [Tech], [UX], [QA], [Ops]

## 0) Proje Kurulumu
- [ ] [Tech] Monorepo veya çok repo kararı (örn. Frontend: Next.js; Backend: NestJS/Django; DB: PostgreSQL)
- [ ] [Tech] Kod standartları (ESLint/Prettier, commit mesaj konvansiyonu)
- [ ] [Ops] Ortamlar: Dev/Staging/Prod
- [ ] [Ops] CI/CD pipeline (test → build → deploy)
- [ ] [Ops] Gizli anahtar yönetimi (dotenv, secret manager)

## 1) Kimliklendirme & Roller (MVP)
- [ ] [Tech] JWT/Refresh token akışı
- [ ] [Tech] Şifre sıfırlama (e-posta token, 30 dk)
- [ ] [Tech] RBAC middlewares (teacher/student/parent)
- [ ] [UX] Giriş/Kayıt/Parola reset ekranları (erişilebilir)

## 2) Kişi & Sınıf Yönetimi (MVP)
- [ ] [Tech] `users`, `teachers`, `students`, `parents` tabloları ve migrasyonlar
- [ ] [Tech] Sınıf CRUD (öğretmen sahipliği)
- [ ] [Tech] Öğrenci ekleme (tek tek & CSV import)
- [ ] [Tech] Veli ekleme ve `student_parents` eşlemesi
- [ ] [QA] Erişim kontrol testleri (veli sadece kendi öğrencisini görür)

## 3) Ödev Modülü (MVP)
- [ ] [Tech] `assignments`, `assignment_targets` migrasyonları
- [ ] [Tech] Ödev oluştur/düzenle/sil API’leri
- [ ] [Tech] Hedefleme: sınıfın tümü veya seçili öğrenciler
- [ ] [Tech] Dosya yükleme (20MB, MIME doğrulama, virüs tarama)
- [ ] [UX] Ödev oluşturma formu (Markdown destekli açıklama)
- [ ] [QA] Ödev oluştur → öğrenci/veli görünürlüğü entegrasyon testi

## 4) Öğrenci Teslim & Veli Onayı (MVP)
- [ ] [Tech] `submissions` akışı (“tamamlandı” kısa yol + dosyalı teslim)
- [ ] [Tech] `parent_acks` akışı (“gördüm”)
- [ ] [UX] Öğrenci paneli: ödev akışı + “Tamamlandı/Teslim Et”
- [ ] [UX] Veli paneli: çocuk seçimi + ödev akışı + “Gördüm”
- [ ] [QA] Durum değişimleri öğretmen raporuna anlık yansıma

## 5) Raporlama & Hatırlatma (MVP)
- [ ] [Tech] Ödev durum API’si (tamamlandı %, geciken listesi)
- [ ] [Tech] E-posta gönderim servisi (transactional provider)
- [ ] [Tech] Zamanlanmış işler (T-1 gün hatırlatma, gecikme bildirimi)
- [ ] [UX] Öğretmen panelinde kart/kutu raporları
- [ ] [QA] E-posta throttle testleri ve teslim takip

## 6) Güvenlik & KVKK (MVP)
- [ ] [Tech] Parola hash (Argon2/BCrypt), güçlü parola politikası
- [ ] [Tech] Rate limit & brute force koruması
- [ ] [Tech] Dosya antivirüs taraması (CI/CD’de ve runtime’da)
- [ ] [Ops] Yedekleme (DB günlük, saklama 30 gün)
- [ ] [Ops] Log saklama politikaları (90 gün)
- [ ] [UX] KVKK onay/aydınlatma metinleri ve ayarlar sayfası
- [ ] [QA] Veri sızıntısı/erişim testleri (403/401)

## 7) Erişilebilirlik & Tasarım (MVP)
- [ ] [UX] Beyaz/sade tema, WCAG 2.1 AA kontrast
- [ ] [UX] Klavye ile tam gezinme, odak halkaları
- [ ] [UX] Form hata iletileri, canlı bölge (ARIA live) bildirimleri
- [ ] [QA] Erişilebilirlik hızlı denetim (Lighthouse/Axe)

## 8) Analitik & Hata İzleme (MVP)
- [ ] [Tech] Event emiter: `assignment_created`, `submission_submitted`, `parent_ack`
- [ ] [Tech] Hata izleme entegrasyonu (Sentry vb.)
- [ ] [UX] Basit analitik panosu (öğretmen özelinde)

## 9) Testler (Sürekli)
- [ ] [QA] Birim testleri (service/controller)
- [ ] [QA] Entegrasyon testleri (API + DB)
- [ ] [QA] E2E akış testleri (Cypress/Playwright)
- [ ] [QA] Yük testi (1000 kullanıcı/10k ödev kartı)

## 10) Dağıtım & Operasyon (MVP)
- [ ] [Ops] Production veritabanı kurulumu (PostgreSQL, otomatik yedek)
- [ ] [Ops] CDN/Obj. Depolama (görseller/dosya ekleri)
- [ ] [Ops] Domain + SSL, ters proxy
- [ ] [Ops] İzleme & uyarı (CPU, bellek, hatalar, e-posta kuyrukları)

## 11) V1+ (Sonraki İyileştirmeler)
- [ ] [V1] Google/Apple ile giriş
- [ ] [V1] Tekrarlayan ödevler
- [ ] [V1] Takvim görünümü + iCal export
- [ ] [V1] Push bildirim (PWA)
- [ ] [V1] SMS/WhatsApp hatırlatma
- [ ] [V1] Rubrik/puanlama ve PDF rapor
- [ ] [V1] Okul yöneticisi rolü ve çoklu öğretmen işbirliği

## Ek: Önerilen Teknolojiler (opsiyonel)
- Frontend: Next.js (App Router), TailwindCSS
- Backend: NestJS (TypeScript) **veya** Django REST
- DB: PostgreSQL, Prisma/TypeORM
- Depolama: S3 uyumlu (minio/Cloud)
- E-posta: Resmi transactional sağlayıcı
- Test: Vitest/Jest + Playwright
