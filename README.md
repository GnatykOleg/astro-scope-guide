# Симулятор Окуляра

Астрономічний застосунок для симуляції поля зору окуляра телескопа (Eyepiece Simulator).

## Стек

- Vite + React + TypeScript
- Tailwind CSS v4
- lucide-react

## Запуск

```bash
npm install
npm run dev     # сервер розробки
npm run build   # production-збірка
npm run lint    # перевірка oxlint
```

## Структура

- `src/App.tsx` — шапка та робоча область у дві колонки
- `src/components/ControlsPanel.tsx` — панель параметрів (ліворуч)
- `src/components/EyepieceViewport.tsx` — кругле поле зору окуляра (праворуч)
