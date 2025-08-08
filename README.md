

## Установка и запуск

### 1. Клонирование репозитория
```bash
git clone <ваш-репозиторий>
cd simple-library
```

### 2. Запуск PostgreSQL (Docker)
```bash
docker run --name library-postgres -e POSTGRES_PASSWORD=postgres -p 5455:5432 -d postgres
```

### 3. Установка зависимостей Backend
```bash
cd backend
npm install 
```

### 4. Настройка переменных окружения Backend
Создайте файл `backend/.env`:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5455/library"
JWT_SECRET="supersecret"
```

### 5. Миграции Prisma (Backend)
```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 6. Установка зависимостей Frontend
```bash
cd ../frontend
npm install
```

### 7. Запуск проектов

#### Backend:
```bash
cd ../backend
npm run start:dev
```

#### Frontend:
```bash
cd ../frontend
npm run dev
```

## Доступ к приложению

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000
- **База данных**: localhost:5455

