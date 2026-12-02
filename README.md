# Практична робота № 7

**Тема:** Реалізація операцій CRUD засобами TypeORM та PostgreSQL

**Варіант:** 5 — Онлайн-аптека (`MedicineEntity`)

**Виконані рівні:** Рівень 1 (Docker Compose, TypeORM та модель Entity), Рівень 2 (персистентний CRUD через Repository)

## Мета роботи

- Навчитися інтегрувати реляційну СКБД PostgreSQL у серверний застосунок на базі NestJS за допомогою Docker Compose.
- Опанувати роботу з об'єктно-реляційним відображенням (ORM) через бібліотеку TypeORM.
- Навчитися проєктувати та декларувати класи сутностей (entities), налаштовувати типи стовпців PostgreSQL, генерувати первинні ключі (UUID) та використовувати автоматичні колонки аудиту (`@CreateDateColumn`, `@UpdateDateColumn`).
- Засвоїти патерн репозиторію (Repository Pattern) на базі `@InjectRepository()` та замінити in-memory сховище на персистентне збереження даних у базі.

## Опис проєкту

Серверний застосунок інтернет-магазину (онлайн-аптека) на NestJS, який зберігає дані про лікарські засоби у PostgreSQL. База даних розгортається в контейнері через Docker Compose, а взаємодія з нею виконується через TypeORM.

### Сутність `MedicineEntity` (таблиця `medicines`)

| Поле | Тип PostgreSQL | Опис |
|---|---|---|
| `id` | `uuid` | Первинний ключ, генерується автоматично (UUID v4) |
| `title` | `varchar(150)` | Назва препарату |
| `price` | `decimal(10,2)` | Ціна |
| `dosageMg` | `integer` | Дозування, мг |
| `isPrescriptionRequired` | `boolean` | Чи потрібен рецепт |
| `expirationDate` | `date` | Термін придатності |
| `createdAt` | `timestamp with time zone` | Дата створення (`@CreateDateColumn`) |
| `updatedAt` | `timestamp with time zone` | Дата оновлення (`@UpdateDateColumn`) |

### Структура проєкту

```
├── docker-compose.yml
├── package.json
├── tsconfig.json
├── nest-cli.json
└── src
    ├── main.ts
    ├── app.module.ts
    └── medicines
        ├── medicines.module.ts
        ├── medicines.controller.ts
        ├── medicines.service.ts
        ├── dto
        │   ├── create-medicine.dto.ts
        │   └── update-medicine.dto.ts
        └── entities
            └── medicine.entity.ts
```

### REST API

| Метод | Маршрут | Опис |
|---|---|---|
| `POST` | `/medicines` | Створити препарат |
| `GET` | `/medicines` | Отримати всі записи (сортування за `createdAt` за спаданням) |
| `GET` | `/medicines/:id` | Отримати запис за ID (404, якщо не знайдено) |
| `PATCH` | `/medicines/:id` | Оновити запис |
| `DELETE` | `/medicines/:id` | Видалити запис з таблиці |

## Технічне забезпечення

- Node.js 18+ та npm
- Docker Engine та Docker Compose V2
- NestJS, `@nestjs/typeorm`, `typeorm`, драйвер `pg`
- PostgreSQL 16 (образ `postgres:16-alpine`)

## Інструкція запуску

1. Клонувати репозиторій та перейти в каталог проєкту.

2. Встановити залежності:

   ```bash
   npm install
   ```

3. Запустити контейнер PostgreSQL у фоновому режимі та перевірити його статус:

   ```bash
   docker compose up -d
   docker compose ps
   ```

4. Запустити застосунок у режимі розробки:

   ```bash
   npm run start:dev
   ```

   Застосунок доступний за адресою `http://localhost:3001`. TypeORM автоматично створює таблицю `medicines` (`synchronize: true`).

5. Зупинити контейнер бази даних:

   ```bash
   docker compose down
   ```

### Параметри підключення до БД

| Параметр | Значення |
|---|---|
| host | `localhost` |
| port | `5432` |
| username | `nest_user` |
| password | `nest_password` |
| database | `store_db` |

## Реалізація

### Рівень 1. Docker Compose, TypeORM та модель Entity

- Файл `docker-compose.yml` описує сервіс `postgres` (образ `postgres:16-alpine`, порт `5432:5432`, змінні середовища, том `pgdata`) без застарілої директиви `version`.
- У `AppModule` підключення налаштовано через `TypeOrmModule.forRoot()` з опціями `autoLoadEntities: true` та `synchronize: true`.
- У каталозі `medicines/entities` створено клас `MedicineEntity` зі строгими типами колонок PostgreSQL. Сутність зареєстровано у `MedicinesModule` через `TypeOrmModule.forFeature([MedicineEntity])`.

#### Запуск застосунку

Компіляція пройшла без помилок, TypeORM підключився до бази, застосунок запущено.

![Запуск застосунку](docs/screenshots/01-start-log.png)

#### Структура таблиці `medicines` у PostgreSQL

Результат команди `docker exec -it nest_store_db psql -U nest_user -d store_db -c "\d medicines"`:

![Структура таблиці medicines](docs/screenshots/02-table-schema.png)

#### Код сутності та модуля

![Entity](docs/screenshots/03-entity.png)

![Module](docs/screenshots/04-module.png)

### Рівень 2. Персистентний CRUD через Repository

- У конструктор `MedicinesService` впроваджено `Repository<MedicineEntity>` через `@InjectRepository(MedicineEntity)`.
- `create` — `repo.create(dto)` та `await repo.save(...)`.
- `findAll` — `repo.find({ order: { createdAt: 'DESC' } })`.
- `findOne` — `repo.findOneBy({ id })`; якщо результат `null`, викидається `NotFoundException`.
- `update` — перевірка існування через `findOne`, застосування змін та `save`.
- `remove` — перевірка існування та `await repo.delete(id)`.

#### Код сервісу, контролера та DTO

![Service](docs/screenshots/05-service.png)

![Controller](docs/screenshots/06-controller.png)

![CreateMedicineDto](docs/screenshots/07-create-dto.png)

![UpdateMedicineDto](docs/screenshots/08-update-dto.png)

## Тестування

### Створення записів (`POST /medicines`)

![Створення записів](docs/screenshots/09-create-requests.png)

### Отримання всіх записів (`GET /medicines`)

![Отримання всіх записів](docs/screenshots/10-get-all.png)

### Отримання, оновлення, видалення за ID та помилка 404

Виконано `GET /medicines/:id`, `PATCH /medicines/:id` (зміна ціни на 55.00), `DELETE /medicines/:id`. Повторний `GET` видаленого запису повертає `404 Not Found` з повідомленням `Сутність з ID ... не знайдена`.

![GET, PATCH, DELETE та 404](docs/screenshots/11-get-patch-delete-404.png)

### Перевірка даних безпосередньо в базі

Запит `SELECT id, title, price FROM medicines;` підтверджує, що дані зберігаються в таблиці PostgreSQL (після видалення одного запису залишилося два).

![Вибірка з бази даних](docs/screenshots/12-db-select.png)

## Висновки

У ході роботи PostgreSQL розгорнуто в Docker Compose та інтегровано з NestJS через TypeORM. Описано сутність `MedicineEntity` зі строгими типами колонок, а in-memory сховище замінено на персистентне збереження через `Repository<T>`. Реалізовано повний набір CRUD-операцій. Таблиця створюється автоматично завдяки `synchronize: true` (використання лише на етапі розробки).

## Відповіді на контрольні питання

1. **ORM (Object-Relational Mapping)** — технологія, що відображає таблиці реляційної БД на класи мови програмування. Переваги TypeORM: менше шаблонного SQL, типізація, переносимість між СУБД, зручна робота з міграціями. Недоліки: додатковий шар абстракції, складніші запити можуть працювати менш ефективно, ніж написаний вручну SQL.
2. **`synchronize: true`** автоматично змінює схему БД відповідно до коду під час старту. У production це може призвести до непередбачуваних змін структури та втрати даних, тому там використовують міграції.
3. **Автоінкремент** — послідовні цілі числа, генеруються базою, передбачувані. **UUID** — глобально унікальний ідентифікатор, який можна згенерувати на будь-якому вузлі без звернення до центральної БД, що зручно в розподілених системах.
4. **Базові методи `Repository<T>`:** вибірка — `find`, `findOne`, `findOneBy`, `findAndCount`; збереження — `create` (в пам'яті), `save`, `insert`; оновлення — `update`, `save`; видалення — `delete`, `remove`, `softDelete`.
5. **`delete()`** видаляє за критерієм/ID одним SQL-запитом без завантаження сутності і не викликає хуків. **`remove()`** приймає екземпляр сутності, видаляє його і викликає підписників/хуки сутності.
6. **Soft Delete** — запис не видаляється фізично, а в колонку `@DeleteDateColumn()` записується дата видалення; методи `find` автоматично відфільтровують такі записи. Це зберігає аудиторський слід і дозволяє відновити запис.
7. **Пагінація `skip`/`take`:** `take` — кількість записів на сторінці, `skip` — кількість пропущених. Для сторінки `page` і розміру `limit`: `skip = (page - 1) * limit`.
8. **`findAndCount()`** повертає масив записів і загальну кількість за одну операцію з однаковими умовами, що зручніше й узгодженіше, ніж окремі виклики `find()` та `count()`.
