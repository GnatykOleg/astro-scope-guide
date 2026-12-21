# CLAUDE.md

Симулятор Окуляра (Eyepiece Simulator) — астрономічний застосунок. Інтерфейс повністю українською.

## Команди

- `npm run dev` — сервер розробки (Vite)
- `npm run build` — `tsc -b && vite build` (перевірка типів + збірка)
- `npm run lint` — oxlint

Перед комітом запускайте `npm run build` і `npm run lint`.

## Стек

Vite 8, React 19, TypeScript, Tailwind CSS v4 (плагін `@tailwindcss/vite`, без `tailwind.config`), lucide-react для іконок.

## Структура

- `src/App.tsx` — шапка та робоча область у дві колонки (панель зліва, вʼюпорт справа)
- `src/components/ControlsPanel.tsx` — панель параметрів
- `src/components/EyepieceViewport.tsx` — кругле поле зору окуляра
- `src/index.css` — підключення Tailwind і базова темна тема

## Конвенції

- Весь текст в UI — українською.
- Темна тема за замовчуванням (палітра `slate`, акцент `indigo`).
- Стилі лише через утиліти Tailwind; окремих CSS-файлів для компонентів немає.
- Компоненти — функціональні, по одному в файлі, іменовані експорти (крім `App`).

## Git-процес

- Не комітити напряму в `main`: feature-гілка → PR → merge.
- Повідомлення комітів — англійською.
