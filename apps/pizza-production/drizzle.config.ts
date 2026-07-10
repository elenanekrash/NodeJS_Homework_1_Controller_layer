import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  out: './drizzle', // папка, куда сохранять SQL-миграции
  schema: './src/db/schema.js', // путь к файлу с вашими таблицами
  dialect: 'postgresql', // укажите ваш диалект: 'postgresql' | 'mysql' | 'sqlite'
  dbCredentials: {
    url: process.env.DATABASE_URL!, // строка подключения из .env
  },
});
