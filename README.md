# Проектная работа "WebLarek. Плохой сервер.", спринт 17

Репозиторий:
<https://github.com/Tatty13/bad-server>

## Подготовка к работе

1. Склонировать репозиторий
2. Создать `backend/.env` на основе `backend/.env.example` и заменить оба значения `AUTH_*_TOKEN_SECRET` случайными секретами.
   Например, сгенерировать каждый командой:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Запустить docker

   ```bash
   docker compose up -d
   ```

4. Наполнить базу данных
   [README.md](.dump%2FREADME.md)
5. Перейти по адресу <http://localhost/> и на странице должны быть продукты.
6. На странице <http://localhost/login/> можно авторизоваться.
7. Админка находится по адресу <http://localhost/admin/>

## Проверки

```bash
cd backend
npm test
npm run lint
npm audit
cd ../frontend
npm run build
npm run lint
npm audit
```

Для локального запуска backend требует разные случайные JWT-секреты длиной не менее 32 символов.
HTTP-запросы ограничены лимитами на стороне Nginx и Express; для Docker настроена ротация журналов.
