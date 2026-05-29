# Контрольная работа 4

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

## Проверка балансироdocker compose stop backend1 backen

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
docker compose start backend1 backend2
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
