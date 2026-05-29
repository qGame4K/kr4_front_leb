# Контрольная работа 4

Проект подготовлен как итог практических занятий 19-23 по дисциплине «Фронтенд и бэкенд разработка».

## Что реализовано

- REST API на Node.js и Express.
- CRUD пользователей в PostgreSQL: `/api/users`.
- CRUD пользователей в NoSQL MongoDB: `/api/mongo-users`.
- CRUD товаров в PostgreSQL: `/api/products`.
- Redis-кэширование:
  - `GET /api/users` и `GET /api/users/:id` на 1 минуту;
  - `GET /api/products` и `GET /api/products/:id` на 10 минут.
- Очистка кэша при создании, обновлении и удалении пользователей/товаров.
- Балансировка нагрузки через Nginx между несколькими backend-сервисами.
- Отказоустойчивость Nginx через `max_fails` и `fail_timeout`.
- Альтернативный балансировщик HAProxy на отдельном порту.
- Полный запуск через Docker Compose.

## Структура

```text
.
├── backend/              # Node.js Express API
├── docker-compose.yml    # Сервисы приложения, БД, Redis и балансировщики
├── nginx.conf            # Nginx upstream с основными и backup backend
├── haproxy.cfg           # Альтернативная балансировка через HAProxy
├── practice_19.md
├── practice_20.md
├── practice_21.md
├── practice_22.md
├── practice_23.md
└── practice_24.md
```

## Запуск

```bash
docker compose up --build
```

Основной вход через Nginx:

```bash
http://localhost/
```

Альтернативный вход через HAProxy:

```bash
http://localhost:8080/
```

Остановка:

```bash
docker compose down
```

Полная очистка контейнеров и данных БД:

```bash
docker compose down -v
```

## Проверка балансировки

Повторите запрос несколько раз:

```bash
curl http://localhost/
curl http://localhost/
curl http://localhost/
```

Ответы должны поочередно приходить от разных backend-сервисов:

```json
{
  "message": "Load balanced API is running",
  "server": "backend-1",
  "port": 3000,
  "timestamp": "2026-05-14T12:00:00.000Z"
}
```

Проверка отказоустойчивости:

```bash
docker compose stop backend1
curl http://localhost/
```

После остановки одного backend Nginx продолжает отправлять запросы на доступные сервисы. Если основные backend недоступны, используется `backend3` как backup.

## Проверка PostgreSQL CRUD

```bash
curl -X POST http://localhost/api/users \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Иван","last_name":"Петров","age":21}'

curl http://localhost/api/users
curl http://localhost/api/users/1

curl -X PATCH http://localhost/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"age":22}'

curl -X DELETE http://localhost/api/users/1
```

## Проверка MongoDB CRUD

```bash
curl -X POST http://localhost/api/mongo-users \
  -H "Content-Type: application/json" \
  -d '{"first_name":"Анна","last_name":"Смирнова","age":20}'

curl http://localhost/api/mongo-users
curl http://localhost/api/mongo-users/1
```

## Проверка Redis-кэша

Создайте товар:

```bash
curl -X POST http://localhost/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Ноутбук","price":75000,"description":"Игровой ноутбук"}'
```

Первый запрос вернет данные с сервера:

```bash
curl http://localhost/api/products
```

```json
{
  "source": "server",
  "data": [
    {
      "id": 1,
      "name": "Ноутбук",
      "price": 75000,
      "description": "Игровой ноутбук",
      "created_at": 1778760000,
      "updated_at": 1778760000
    }
  ]
}
```

Повторный запрос в течение 10 минут вернет данные из Redis:

```json
{
  "source": "cache",
  "data": [
    {
      "id": 1,
      "name": "Ноутбук",
      "price": 75000,
      "description": "Игровой ноутбук",
      "created_at": 1778760000,
      "updated_at": 1778760000
    }
  ]
}
```

При изменении или удалении товара кэш очищается:

```bash
curl -X PATCH http://localhost/api/products/1 \
  -H "Content-Type: application/json" \
  -d '{"price":69990}'
```

## Локальные тесты backend

```bash
cd backend
npm install
npm test
```

## Ссылка для сдачи

После публикации проекта необходимо сделать репозиторий открытым и прикрепить ссылку в СДО: «Задания текущего контроля -> Контрольная работа №4».
