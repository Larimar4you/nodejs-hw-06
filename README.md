# REST API дошки оголошень

REST API для дошки оголошень з JWT-автентифікацією, авторизацією та контролем доступу. Реалізовано в рамках навчального завдання магістратури з Software Engineering & AI.

## Загальний опис

Сервер надає JSON API для клієнтських застосунків без рендерингу HTML. Анонімні користувачі можуть переглядати оголошення, шукати та сортувати їх. Авторизовані користувачі можуть створювати оголошення, додавати фотографії, редагувати та видаляти лише власні оголошення.

## Функціональність

- Реєстрація, вхід, вихід та отримання профілю користувача.
- JWT access token (15 хвилин) та refresh token (7 днів), ротація refresh-токенів.
- CRUD оголошень, перевірка прав власника, пошук, сортування та пагінація.
- Завантаження фотографій через Multer та Cloudinary.
- Валідація запитів за допомогою Zod і централізована обробка помилок.
- Helmet, CORS з переліком дозволених origin та обмеження частоти запитів до маршрутів автентифікації.
- Структуроване логування HTTP-запитів і подій застосунку.
- OpenAPI / Swagger UI та автоматизовані тести валідації.

## Технологічний стек

| Технологія                                         | Призначення                          |
| -------------------------------------------------- | ------------------------------------ |
| Node.js, TypeScript, tsx                           | Середовище виконання та розробки     |
| Express 5                                          | HTTP API                             |
| PostgreSQL, Prisma 7, @prisma/adapter-pg           | База даних та ORM                    |
| Zod 4                                              | Валідація                            |
| bcrypt, jsonwebtoken                               | Хешування паролів та JWT             |
| Multer, Cloudinary                                 | Завантаження та зберігання зображень |
| Helmet, CORS, express-rate-limit                   | Захист HTTP API                      |
| Pino, pino-http, pino-pretty                       | Логування                            |
| @asteasolutions/zod-to-openapi, swagger-ui-express | Документація API                     |
| dotenv                                             | Змінні середовища                    |
| Vitest                                             | Автоматизоване тестування            |

## Встановлення та запуск

Потрібні Node.js, npm, запущений PostgreSQL і, для завантаження фотографій, обліковий запис Cloudinary.

```bash
git clone https://github.com/Larimar4you/nodejs-hw-06.git
cd nodejs-hw-06
npm ci
cp .env.example .env
```

Заповніть локальний файл `.env`:

```dotenv
DATABASE_URL=postgresql://postgres:password@localhost:5432/announcements?schema=public
JWT_SECRET=your-secret-key-at-least-256-bits-long
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Значення DATABASE_URL, JWT_SECRET та ключі Cloudinary потрібно замінити власними. Не публікуйте файл `.env` або секретні ключі в Git. Шаблон `.env.example` не містить секретів.

Додаткові змінні: `PORT` (за замовчуванням 3000), `LOG_LEVEL` (info), `NODE_ENV`.

Створіть базу даних, якщо вона ще не існує, застосуйте міграції, згенеруйте Prisma Client і запустіть сервер:

```bash
npm run prisma:migrate
npm run prisma:generate
npm run dev
```

Swagger UI: [http://localhost:3000/api-docs](http://localhost:3000/api-docs).

## Маршрути API

### Auth

| Метод | Шлях           | Опис                   | Bearer token |
| ----- | -------------- | ---------------------- | ------------ |
| POST  | /auth/register | Реєстрація             | Ні           |
| POST  | /auth/login    | Вхід                   | Ні           |
| POST  | /auth/refresh  | Оновлення пари токенів | Ні           |
| POST  | /auth/logout   | Вихід                  | Так          |
| GET   | /auth/me       | Профіль користувача    | Так          |

Для захищених маршрутів передавайте заголовок `Authorization: Bearer ACCESS_TOKEN`. Для оновлення токенів передавайте `refreshToken` у JSON-тілі запиту. Після ротації попередній refresh-токен стає недійсним. Вихід видаляє refresh-токени користувача.

### Оголошення

| Метод  | Шлях               | Опис                                   | Bearer token |
| ------ | ------------------ | -------------------------------------- | ------------ |
| GET    | /announcements     | Список оголошень                       | Ні           |
| GET    | /announcements/:id | Деталі оголошення                      | Ні           |
| POST   | /announcements     | Створення                              | Так          |
| PATCH  | /announcements/:id | Часткове оновлення власного оголошення | Так          |
| DELETE | /announcements/:id | Видалення власного оголошення          | Так          |

## Параметри та валідація

### GET /announcements

| Параметр query | Опис                                                           |
| -------------- | -------------------------------------------------------------- |
| search         | Пошук за назвою без урахування регістру                        |
| sort           | newest (за замовчуванням) або oldest                           |
| page           | Додатне ціле число, за замовчуванням 1; 10 записів на сторінку |

Відповідь містить список оголошень та об'єкт pagination з полями total, page, totalPages, perPage.

### POST /auth/register

| Поле     | Вимоги                |
| -------- | --------------------- |
| username | 3–30 символів         |
| email    | Коректна email-адреса |
| password | Мінімум 6 символів    |
| name     | Мінімум 2 символи     |

### POST /announcements

| Поле        | Вимоги                                               |
| ----------- | ---------------------------------------------------- |
| title       | 5–50 символів                                        |
| description | Мінімум 10 символів                                  |
| price       | Число більше 0                                       |
| category    | sale, service, job або other                         |
| image       | Необов'язковий файл зображення (multipart/form-data) |

PATCH використовує ті самі правила, але поля необов'язкові. Потрібно передати щонайменше одне поле або зображення. ID оголошення має бути додатним цілим числом.

## Завантаження фотографій

Без фотографії можна надсилати JSON. Для завантаження використовуйте multipart/form-data та поле `image`.

- Максимальний розмір файлу: 5 МіБ.
- Multer перевіряє MIME-тип (image/\*) та тимчасово зберігає файл у uploads/.
- Cloudinary зберігає зображення в папці announcements.
- У PostgreSQL зберігається HTTPS-посилання imageUrl, а не сам файл.
- Сервіс видаляє тимчасовий файл після спроби завантаження; middleware також очищає файл у разі помилки валідації.

Приклад створення оголошення (замість ACCESS_TOKEN підставте свій токен):

```bash
curl -X POST http://localhost:3000/announcements \
  -H "Authorization: Bearer ACCESS_TOKEN" \
  -F "title=Продам велосипед" \
  -F "description=Велосипед у гарному стані" \
  -F "price=150" \
  -F "category=sale" \
  -F "image=@Bicycle.jpg"
```

## Безпека та логування

- Паролі зберігаються у вигляді хешів bcrypt.
- JWT middleware перевіряє access token; контролери перевіряють власника оголошення.
- Helmet додає захисні HTTP-заголовки.
- CORS дозволяє origin з ALLOWED_ORIGINS та запити без Origin.
- Для маршрутів /auth встановлено ліміт 10 запитів за 15 хвилин.
- Pino та pino-http логують запити, помилки та події застосунку.
- Файли .env, node_modules, generated/prisma та uploads не призначені для публікації в репозиторії.

## Моделі Prisma

| Модель       | Основні поля                                                                                    |
| ------------ | ----------------------------------------------------------------------------------------------- |
| User         | id, username (унікальний), email (унікальний), password, name, createdAt                        |
| RefreshToken | id, token (унікальний), userId, expiresAt, createdAt                                            |
| Announcement | id, title, description, price, category, userId, imageUrl (необов'язкове), createdAt, updatedAt |

User має зв'язки один-до-багатьох з RefreshToken та Announcement. Category — enum: sale, service, job, other.

## Структура проєкту

```text
nodejs-hw-06/
├── prisma/
│   ├── client.ts
│   ├── schema.prisma
│   └── migrations/
├── src/
│   ├── config/cloudinary.ts
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   └── announcements.controller.ts
│   ├── middleware/
│   │   ├── authenticate.ts
│   │   ├── upload.ts
│   │   └── validate.ts
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   └── announcements.routes.ts
│   ├── services/cloudinary.service.ts
│   ├── validators/
│   │   ├── auth.validator.ts
│   │   └── announcements.validator.ts
│   ├── logger.ts
│   └── openapi.ts
├── tests/auth.test.ts
├── app.ts
├── Bicycle.jpg
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── prisma.config.ts
├── tsconfig.json
├── vitest.config.ts
└── README.md
```

## Доступні команди

| Команда                 | Опис                                                 |
| ----------------------- | ---------------------------------------------------- |
| npm run dev             | Запуск у режимі розробки з автоматичним перезапуском |
| npm start               | Запуск застосунку                                    |
| npm run prisma:migrate  | Створення та застосування міграцій                   |
| npm run prisma:generate | Генерація Prisma Client                              |
| npm test                | Запуск тестів Vitest                                 |
| npx tsc --noEmit        | Перевірка типів TypeScript без генерації файлів      |

## Тестування

```bash
npm test
npx tsc --noEmit
```

У tests/auth.test.ts реалізовано три unit-тести RegisterSchema:

- прийняття коректних реєстраційних даних;
- відхилення некоректної email-адреси;
- відхилення занадто короткого пароля.

Для ручної перевірки HTTP-маршрутів можна використовувати Swagger UI або Postman. Для перевірки завантаження фотографій потрібне підключення до Cloudinary.

## Ліцензія

ISC

## Автор

Lara Kosta — Software Engineering & AI, MSc Student.

GitHub: [Larimar4you](https://github.com/Larimar4you)
