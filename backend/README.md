# Ödev Takip Sistemi - Backend

NestJS tabanlı RESTful API servisi. Öğretmen, öğrenci ve velilerin ödev takibini sağlayan kapsamlı backend çözümü.

## 🚀 Özellikler

- **Kimliklendirme**: JWT + Refresh Token tabanlı güvenli giriş
- **Yetkilendirme**: Rol tabanlı erişim kontrolü (RBAC)
- **Veritabanı**: PostgreSQL + TypeORM
- **E-posta**: Nodemailer ile bildirim sistemi
- **Validasyon**: Class Validator ile giriş validasyonu
- **Dokümantasyon**: Swagger/OpenAPI

## 📦 Teknolojiler

- **NestJS** - Node.js framework
- **TypeScript** - Tip güvenliği
- **PostgreSQL** - Veritabanı
- **TypeORM** - ORM
- **JWT** - Kimliklendirme
- **Bcrypt** - Şifre hash'i
- **Nodemailer** - E-posta servisi

## 🏗️ Proje Yapısı

```
src/
├── entities/                 # TypeORM veritabanı entity'leri
│   ├── user.entity.ts       # Kullanıcı entity
│   ├── teacher.entity.ts    # Öğretmen entity
│   ├── student.entity.ts    # Öğrenci entity
│   ├── parent.entity.ts     # Veli entity
│   ├── class.entity.ts      # Sınıf entity
│   ├── assignment.entity.ts # Ödev entity
│   ├── submission.entity.ts # Teslim entity
│   └── ...
├── modules/                  # NestJS modülleri
│   ├── auth/                # Kimliklendirme modülü
│   ├── users/               # Kullanıcı yönetimi
│   ├── classes/             # Sınıf yönetimi
│   ├── assignments/         # Ödev modülü
│   ├── submissions/         # Teslim sistemi
│   ├── email/               # E-posta servisi
│   └── reports/             # Raporlama
├── database/                 # Veritabanı konfigürasyonu
├── app.module.ts            # Ana uygulama modülü
└── main.ts                  # Uygulama giriş noktası
```

## 🚀 Kurulum

### Gereksinimler
- Node.js 18+
- PostgreSQL 14+
- npm

### Adımlar

1. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

2. **Ortam değişkenlerini ayarlayın:**
   ```bash
   cp .env.example .env
   ```

   `.env` dosyasını düzenleyin:
   ```env
   # Veritabanı
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=your_password
   DB_DATABASE=odev_takip

   # JWT
   JWT_SECRET=your-super-secret-jwt-key
   JWT_EXPIRES_IN=7d

   # E-posta
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your-app-password
   ```

3. **Veritabanını hazırlayın:**
   ```sql
   CREATE DATABASE odev_takip;
   ```

4. **Uygulamayı çalıştırın:**
   ```bash
   # Geliştirme modu
   npm run start:dev

   # Production build
   npm run build
   npm run start:prod
   ```

## 📚 API Dokümantasyonu

### Swagger UI
Uygulama çalıştığında:
- **URL**: `http://localhost:3001`
- **Swagger**: `http://localhost:3001/api`

### Ana Endpoint'ler

#### Auth
```http
POST /auth/login
POST /auth/register
POST /auth/refresh
POST /auth/logout
```

#### Users
```http
GET  /users
POST /users
GET  /users/:id
PATCH /users/:id
DELETE /users/:id
```

#### Classes
```http
GET /classes
POST /classes
GET /classes/:id
PATCH /classes/:id
POST /classes/:id/students
```

#### Assignments
```http
GET /assignments
POST /assignments
GET /assignments/:id
PATCH /assignments/:id
DELETE /assignments/:id
```

#### Submissions
```http
POST /submissions/assignments/:id
PATCH /submissions/:id
GET /submissions
POST /submissions/acknowledge
```

#### Reports
```http
GET /reports/dashboard
GET /reports/assignments/stats
GET /reports/classes
GET /reports/students
```

## 🔧 Komutlar

```bash
# Geliştirme
npm run start:dev

# Build
npm run build

# Production
npm run start:prod

# Test
npm run test
npm run test:watch
npm run test:cov

# Lint
npm run lint
npm run lint:fix
```

## 🗄️ Veritabanı Şeması

### Ana Tablolar

- **users** - Kullanıcı bilgileri
- **teachers/students/parents** - Rol tabanlı bilgiler
- **classes** - Sınıf bilgileri
- **enrollments** - Öğrenci-sınıf ilişkisi
- **student_parents** - Öğrenci-veli ilişkisi
- **assignments** - Ödev bilgileri
- **assignment_targets** - Ödev hedefleri
- **submissions** - Öğrenci teslimleri
- **parent_acks** - Veli onayları
- **notifications** - Bildirimler
- **audit_logs** - Denetim kayıtları

## 🔒 Güvenlik

- **JWT Authentication**: Güvenli token tabanlı kimliklendirme
- **Password Hashing**: Argon2/BCrypt ile şifre hash'i
- **Rate Limiting**: Brute force koruması
- **Input Validation**: Class validator ile giriş validasyonu
- **SQL Injection Protection**: Parameterized queries
- **XSS Protection**: Input sanitization

## 📊 Monitoring

- **Health Check**: `/health` endpoint'i
- **Metrics**: Prometheus metrics (gelecekte)
- **Logging**: Winston logger
- **Error Tracking**: Sentry (gelecekte)

## 🧪 Test

```bash
# Unit testler
npm run test

# E2E testler
npm run test:e2e

# Test coverage
npm run test:cov
```

## 🚀 Deployment

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3001
CMD ["npm", "run", "start:prod"]
```

### PM2
```bash
npm install -g pm2
pm2 start dist/main.js --name odev-takip-backend
```

## 🤝 Katkıda Bulunma

1. Bu repository'yi fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

---

*Ödev Takip Sistemi - Backend API*