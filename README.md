# Ödev Takip Sistemi

Öğretmen, öğrenci ve velilerin ödev takibini kolaylaştıran kapsamlı bir web uygulaması.

## 🚀 Özellikler

### MVP (Minimum Viable Product)
- ✅ **Kimliklendirme & Yetkilendirme**
  - JWT tabanlı güvenli giriş sistemi
  - Rol tabanlı erişim kontrolü (Öğretmen, Öğrenci, Veli)
  - Şifre sıfırlama ve güvenli oturum yönetimi

- ✅ **Kişi & Sınıf Yönetimi**
  - Kullanıcı kayıt ve profili yönetimi
  - Sınıf oluşturma ve öğrenci ekleme
  - Öğrenci-veli ilişkilendirme

- ✅ **Ödev Modülü**
  - Ödev oluşturma ve düzenleme
  - Sınıf veya seçili öğrenciler için hedefleme
  - Dosya ekleme ve açıklama desteği
  - Teslim tarihi takibi

- ✅ **Teslim & Onay Sistemi**
  - Öğrenci teslim oluşturma
  - Veli onay sistemi ("Gördüm" işareti)
  - Durum takibi ve bildirimler

- ✅ **E-posta Bildirimleri**
  - Ödev oluşturma bildirimleri
  - Teslim hatırlatmaları
  - Veli onay bildirimleri

- ✅ **Raporlama & Analitik**
  - Ödev durum raporları
  - Sınıf bazlı istatistikler
  - Öğrenci performans takibi
  - Dashboard ve genel görünüm

- ✅ **Kullanıcı Arayüzü & Erişilebilirlik**
  - Next.js tabanlı modern UI
  - TailwindCSS ile responsive tasarım
  - WCAG 2.1 AA erişilebilirlik standartları
  - Klavye navigasyonu ve screen reader desteği

## 🏗️ Teknoloji Altyapısı

### Backend (NestJS)
- **Framework**: NestJS (TypeScript)
- **Veritabanı**: PostgreSQL
- **ORM**: TypeORM
- **Kimliklendirme**: JWT + Refresh Token
- **E-posta**: Nodemailer
- **Validasyon**: Class Validator

### Frontend (Next.js)
- **Framework**: Next.js 15 (App Router)
- **Dil**: TypeScript
- **UI**: TailwindCSS v4
- **HTTP Client**: Axios
- **State Management**: React Context

## 📁 Proje Yapısı

```
ödevtakip.nosync/
├── backend/                    # NestJS API
│   ├── src/
│   │   ├── entities/          # TypeORM entities
│   │   ├── modules/           # NestJS modülleri
│   │   │   ├── auth/          # Kimliklendirme
│   │   │   ├── users/         # Kullanıcı yönetimi
│   │   │   ├── classes/       # Sınıf yönetimi
│   │   │   ├── assignments/   # Ödev modülü
│   │   │   ├── submissions/   # Teslim sistemi
│   │   │   ├── email/         # E-posta servisi
│   │   │   └── reports/       # Raporlama
│   │   ├── database/          # Veritabanı konfigürasyonu
│   │   └── app.module.ts      # Ana modül
│   ├── .env.example           # Ortam değişkenleri örneği
│   └── README.md
├── frontend/                   # Next.js UI
│   ├── src/
│   │   ├── app/               # Next.js app router
│   │   │   ├── dashboard/     # Dashboard sayfası
│   │   │   ├── login/         # Giriş sayfası
│   │   │   ├── register/      # Kayıt sayfası
│   │   │   └── layout.tsx     # Ana layout
│   │   ├── components/        # React bileşenleri
│   │   ├── lib/               # Yardımcı kütüphaneler
│   │   └── globals.css        # Global stiller
│   └── README.md
├── prd.md                     # Ürün gereksinimleri
└── todo.md                    # Görev listesi
```

## 🚀 Kurulum ve Çalıştırma

### Gereksinimler
- Node.js 18+
- PostgreSQL 14+
- npm veya yarn

### Backend Kurulumu

```bash
cd backend
npm install
cp .env.example .env
# .env dosyasını düzenleyin
npm run start:dev
```

### Frontend Kurulumu

```bash
cd frontend
npm install
npm run dev
```

### Veritabanı Kurulumu

1. PostgreSQL veritabanı oluşturun
2. Backend `.env` dosyasında veritabanı bilgilerini güncelleyin
3. Uygulama ilk çalıştığında tablolar otomatik oluşturulacaktır

## 📊 API Endpoint'leri

### Auth Endpoints
- `POST /auth/login` - Giriş
- `POST /auth/register` - Kayıt
- `POST /auth/refresh` - Token yenileme
- `POST /auth/logout` - Çıkış

### User Management
- `GET /users` - Kullanıcıları listele
- `POST /users` - Kullanıcı oluştur
- `PATCH /users/:id` - Kullanıcı güncelle
- `DELETE /users/:id` - Kullanıcı sil

### Classes
- `GET /classes` - Sınıfları listele
- `POST /classes` - Sınıf oluştur
- `POST /classes/:id/students` - Öğrenci ekle

### Assignments
- `GET /assignments` - Ödevleri listele
- `POST /assignments` - Ödev oluştur
- `PATCH /assignments/:id` - Ödev güncelle
- `DELETE /assignments/:id` - Ödev sil

### Submissions
- `POST /submissions/assignments/:id` - Teslim oluştur
- `PATCH /submissions/:id` - Teslim güncelle
- `POST /submissions/acknowledge` - Veli onayı

### Reports
- `GET /reports/dashboard` - Dashboard istatistikleri
- `GET /reports/assignments/stats` - Ödev istatistikleri
- `GET /reports/classes` - Sınıf raporları

## 🎯 Kullanım Senaryoları

### Öğretmen
1. Sınıf oluştur ve öğrencileri ekle
2. Ödev oluştur ve hedefle
3. Öğrenci teslimlerini takip et
4. Raporları incele

### Öğrenci
1. Hesabınla giriş yap
2. Ödevlerini görüntüle
3. Teslim oluştur
4. İlerlemeyi takip et

### Veli
1. Hesabınla giriş yap
2. Çocuğunun ödevlerini gör
3. "Gördüm" onayı ver
4. İlerlemeyi takip et

## 🔒 Güvenlik

- JWT tabanlı kimliklendirme
- Argon2/BCrypt şifre hash'i
- Rate limiting
- Input validasyonu
- SQL injection koruması
- XSS koruması

## ♿ Erişilebilirlik

- WCAG 2.1 AA uyumluluğu
- Klavye navigasyonu
- Screen reader desteği
- High contrast mode
- Reduced motion desteği
- Skip links

## 📈 Performans

- Next.js App Router ile optimizasyon
- PostgreSQL indeksleri
- Redis cache (gelecekte)
- CDN dosya servisi (gelecekte)

## 🧪 Test

```bash
# Backend testleri
cd backend
npm run test

# Frontend testleri (gelecekte)
cd frontend
npm run test
```

## 🚀 Deployment

### Backend
```bash
cd backend
npm run build
npm run start:prod
```

### Frontend
```bash
cd frontend
npm run build
npm start
```

## 🤝 Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Commit edin (`git commit -m 'Add amazing feature'`)
4. Push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## 📧 İletişim

Proje sahibi: Veli Keçeci
E-posta: info@velikececi.com

---

*Bu proje eğitim amaçlı geliştirilmiştir.*
