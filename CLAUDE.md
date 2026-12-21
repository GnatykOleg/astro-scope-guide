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

- `src/App.tsx` — шапка з вкладками («Симулятор окуляра» / «Підбір телескопа») і спільний стан симулятора
- `src/components/ControlsPanel.tsx` — слайдери апертури, фокусу, окуляра, шкали Бортла та розрахункові величини
- `src/components/EyepieceViewport.tsx` — кругле поле зору (SVG): зорі залежать від граничної величини
- `src/components/TelescopeRecommender.tsx` — майстер із 4 питань і картки рекомендацій
- `src/data/telescopes.ts` — каталог телескопів (оптичні характеристики, оцінки, плюси/мінуси)
- `src/lib/recommend.ts` — рушій підбору (бюджет відсікає, решта — зважені бали)
- `src/lib/optics.ts` — тип `SimulatorSettings`, формули оптики, шкала Бортла
- `src/index.css` — підключення Tailwind і базова темна тема

## Конвенції

- Весь текст в UI — українською.
- Темна тема за замовчуванням (палітра `slate`, акцент `indigo`).
- Стилі лише через утиліти Tailwind; окремих CSS-файлів для компонентів немає.
- Компоненти — функціональні, по одному в файлі, іменовані експорти (крім `App`).

## Git-процес

- Не комітити напряму в `main`: feature-гілка → PR → merge.
- Повідомлення комітів — англійською.
