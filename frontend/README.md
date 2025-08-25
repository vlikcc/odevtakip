# Ödev Takip Sistemi - Frontend

Next.js tabanlı modern web uygulaması. Öğretmen, öğrenci ve velilerin ödev takibini sağlayan kullanıcı dostu arayüz.

## 🚀 Özellikler

- **Modern UI**: Next.js 15 + TypeScript + TailwindCSS
- **Responsive Design**: Mobil uyumlu tasarım
- **Erişilebilirlik**: WCAG 2.1 AA standartlarında erişilebilirlik
- **Real-time**: Anlık bildirimler ve güncellemeler
- **Offline Support**: Service Worker ile offline çalışma
- **PWA Ready**: Progressive Web App özelliklerini destekler

## 📦 Teknolojiler

- **Next.js 15** - React framework
- **TypeScript** - Tip güvenliği
- **TailwindCSS v4** - Utility-first CSS
- **Axios** - HTTP client
- **React Context** - State management
- **React Hook Form** - Form yönetimi (gelecekte)

## 🏗️ Proje Yapısı

```
src/
├── app/                      # Next.js 15 app router
│   ├── dashboard/           # Dashboard sayfası
│   ├── login/               # Giriş sayfası
│   ├── register/            # Kayıt sayfası
│   ├── layout.tsx           # Ana layout
│   ├── page.tsx             # Ana sayfa
│   └── globals.css          # Global stiller
├── components/               # React bileşenleri
│   ├── layout/
│   │   └── header.tsx       # Ana navigasyon
│   └── ui/                  # UI bileşenleri (gelecekte)
├── lib/                     # Yardımcı kütüphaneler
│   ├── api-client.ts        # API client
│   └── auth-context.tsx     # Kimliklendirme context'i
└── types/                   # TypeScript tipleri (gelecekte)
```

## 🚀 Kurulum

### Gereksinimler
- Node.js 18+
- npm

### Adımlar

1. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

2. **Ortam değişkenlerini ayarlayın:**
   ```bash
   cp .env.example .env.local
   ```

   `.env.local` dosyasını düzenleyin:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3001
   ```

3. **Uygulamayı çalıştırın:**
   ```bash
   # Geliştirme modu
   npm run dev

   # Build
   npm run build

   # Production
   npm start
   ```

## 🎯 Kullanım

### Giriş ve Kayıt
- `/login` - Kullanıcı girişi
- `/register` - Yeni kullanıcı kaydı
- `/dashboard` - Ana dashboard

### Kullanıcı Rolleri

#### Öğretmen
- Sınıf oluşturma ve yönetme
- Öğrenci ekleme
- Ödev oluşturma ve hedefleme
- Raporları görüntüleme
- E-posta ayarları

#### Öğrenci
- Ödevleri görüntüleme
- Teslim oluşturma
- İlerlemeyi takip etme
- Profil yönetimi

#### Veli
- Çocuğun ödevlerini görüntüleme
- "Gördüm" onayı verme
- İlerleme takibi
- Bildirim ayarları

## 🎨 Tasarım Sistemi

### Renk Paleti
```css
/* Ana renkler */
--primary: #3b82f6;     /* Mavi */
--secondary: #6b7280;   /* Gri */
--success: #10b981;     /* Yeşil */
--warning: #f59e0b;     /* Sarı */
--danger: #ef4444;      /* Kırmızı */

/* Nötr renkler */
--gray-50: #f9fafb;
--gray-100: #f3f4f6;
--gray-200: #e5e7eb;
--gray-900: #111827;
```

### Bileşenler

#### Button
```tsx
// Ana button
<button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">

// İkincil button
<button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-md">

// Danger button
<button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md">
```

#### Form
```tsx
// Input
<input className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500">

// Label
<label className="block text-sm font-medium text-gray-700 mb-2">

// Error message
<p className="text-red-600 text-sm mt-1">
```

#### Card
```tsx
<div className="bg-white shadow rounded-lg p-6">
  <h3 className="text-lg font-medium text-gray-900">Card Title</h3>
  <p className="text-gray-600 mt-2">Card content</p>
</div>
```

## ♿ Erişilebilirlik

### WCAG 2.1 AA Uyumluluğu

- **Keyboard Navigation**: Tüm etkileşimler klavye ile erişilebilir
- **Screen Readers**: ARIA labels ve semantic HTML
- **Color Contrast**: 4.5:1 minimum kontrast oranı
- **Focus Management**: Görünür focus indicator'ları
- **Reduced Motion**: `prefers-reduced-motion` desteği

### Erişilebilirlik Özellikleri

```tsx
// Skip link
<a href="#main-content" className="skip-link">Ana içeriğe geç</a>

// Screen reader only text
<span className="sr-only">Ekran okuyucu metni</span>

// ARIA attributes
<button aria-label="Ödev oluştur" aria-describedby="create-help">
  Ödev Oluştur
</button>
```

## 📱 Responsive Design

### Breakpoints
```css
/* Mobile First */
sm: 640px   /* Küçük tablet */
md: 768px   /* Tablet */
lg: 1024px  /* Dizüstü */
xl: 1280px  /* Büyük ekran */
```

### Grid Sistemi
```tsx
// Responsive grid
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">

// Responsive flex
<div className="flex flex-col sm:flex-row gap-4">
```

## 🔧 Geliştirme

### Komutlar

```bash
# Geliştirme sunucusu
npm run dev

# Build
npm run build

# Lint kontrolü
npm run lint

# TypeScript kontrolü
npx tsc --noEmit
```

### Kod Standartları

- **ESLint**: Kod kalitesi ve tutarlılık
- **Prettier**: Otomatik kod formatı
- **TypeScript**: Tip güvenliği
- **Conventional Commits**: Commit mesajları

## 🌐 API Entegrasyonu

### API Client Yapısı

```tsx
import { apiClient } from '@/lib/api-client';

// Kullanım örneği
const assignments = await apiClient.getAssignments();
const user = await apiClient.createUser(userData);
```

### Authentication Flow

```tsx
// Login
const response = await apiClient.login({ email, password });

// API çağrıları otomatik olarak token ekler
const data = await apiClient.getDashboardStats();
```

## 📊 State Management

### Auth Context
```tsx
import { useAuth } from '@/lib/auth-context';

function MyComponent() {
  const { user, login, logout, isLoading } = useAuth();

  // Kullanım
}
```

## 🚀 Deployment

### Vercel
```bash
# Vercel CLI ile
npx vercel

# Environment variables
VERCEL_ENV=production
NEXT_PUBLIC_API_URL=https://api.example.com
```

### Docker
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

## 🧪 Test

```bash
# Unit testler (gelecekte)
npm run test

# E2E testler (gelecekte)
npm run test:e2e

# Accessibility test
npm run test:a11y
```

## 🤝 Katkıda Bulunma

1. Bu repository'yi fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

### Geliştirme Standartları

- **Component Naming**: PascalCase (UserCard, AssignmentList)
- **File Naming**: kebab-case (user-card.tsx, assignment-list.tsx)
- **Hook Naming**: camelCase (useAuth, useAssignments)
- **Type Naming**: PascalCase (User, Assignment, ApiResponse)

## 📈 Performans

### Optimizasyonlar
- **Next.js App Router**: Server Components ve streaming
- **Image Optimization**: Next.js Image component
- **Code Splitting**: Otomatik kod bölme
- **Caching**: API response caching

### Bundle Analizi
```bash
# Bundle analyzer
npm run build --analyze
```

## 🔍 SEO

### Meta Tags
```tsx
export const metadata: Metadata = {
  title: 'Ödev Takip Sistemi',
  description: 'Öğretmen, öğrenci ve velilerin ödev takibini kolaylaştıran platform',
  keywords: 'ödev, takip, öğrenci, öğretmen, veli',
  openGraph: {
    title: 'Ödev Takip Sistemi',
    description: 'Öğretmen, öğrenci ve velilerin ödev takibini kolaylaştıran platform',
    type: 'website',
  },
};
```

## 📝 Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

---

*Ödev Takip Sistemi - Modern Web Arayüzü*