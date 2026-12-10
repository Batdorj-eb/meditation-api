# Meditation API

Мэдээллийн хуудасны (`/information`) нийтлэлийг нэмэх, унших, засах, устгах жижиг API. Шинэ хэсэг нэмэхдээ `src/modules/<нэр>/` дотор route, schema, service үүсгээд `src/app.ts` дээр бүртгэнэ.

## Асаах

Энэ машин дээр 5432 портын Postgres өөр нууц үгтэй тул төслийн бааз 5433 порт дээр тусдаа ажиллана. Компьютер дахин ассаны дараа:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" -D .pgdata -l .pgdata\server.log -o "-p 5433" start
```

Docker байвал 5432 ашиглаж, `.env` доторх портыг 5432 болгоно:

```powershell
docker compose up -d
Copy-Item .env.example .env
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Postgres аль хэдийн ассан бол өөрийн хэрэглэгчээр нэвтэрч бааз үүсгээд `.env` доторх `DATABASE_URL`-аа тааруулна:

```sql
CREATE USER meditation WITH PASSWORD 'meditation';
CREATE DATABASE meditation OWNER meditation;
```

API `http://localhost:4000` дээр асна. Frontend `http://localhost:3000`-оос дуудахад CORS нээлттэй.

## Замууд

| Арга | Зам | Үйлдэл |
| --- | --- | --- |
| GET | `/health` | Амьд эсэх |
| GET | `/api/articles` | Жагсаалт. `tag`, `q`, `limit`, `offset` |
| GET | `/api/articles/:id` | Нэг нийтлэл |
| POST | `/api/articles` | Нэмэх |
| PUT | `/api/articles/:id` | Засах |
| DELETE | `/api/articles/:id` | Устгах |

Хариу нь сайт дээрх `InfoArticle`-тай ижил: `id`, `title`, `date` (`YYYY.MM.DD`), `tag`, `source`, `sourceUrl`, `desc`, `body`, `image`.
