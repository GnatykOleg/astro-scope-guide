import { expect, test, type Page } from './fixtures'
import { numberField, slider } from './helpers'

const canvasHash = (page: Page) =>
  page.locator('canvas').evaluate((c: HTMLCanvasElement) => {
    const d = c.toDataURL()
    let h = 0
    for (let i = 0; i < d.length; i += 97) h = (h * 31 + d.charCodeAt(i)) | 0
    return h
  })

const setNumber = async (page: Page, name: string, value: string) => {
  const f = numberField(page, name)
  await f.fill(value)
  await f.press('Enter')
}

test.beforeEach(async ({ page }) => {
  await page.goto('/#/simulator')
  await expect(page.locator('canvas')).toBeVisible()
})

test('manual input is clamped to the allowed range', async ({ page }) => {
  await setNumber(page, 'Апертура телескопа', '999')
  await expect(numberField(page, 'Апертура телескопа')).toHaveValue('400')
  await setNumber(page, 'Апертура телескопа', '20')
  await expect(numberField(page, 'Апертура телескопа')).toHaveValue('50')
  await setNumber(page, 'Фокус окуляра', '1')
  await expect(numberField(page, 'Фокус окуляра')).toHaveValue('4')
  await setNumber(page, 'Шкала Бортла', '15')
  await expect(numberField(page, 'Шкала Бортла')).toHaveValue('9')
})

test('non-numeric and empty input do not break the field', async ({ page }) => {
  const f = numberField(page, 'Апертура телескопа')
  await f.fill('абв')
  await f.press('Enter')
  await expect(f).toHaveValue('130')
  await f.fill('')
  await f.blur()
  await expect(f).toHaveValue('130')
})

test('arrows change by the step and disable at the limits', async ({ page }) => {
  const f = numberField(page, 'Апертура телескопа')
  await page.getByRole('button', { name: 'Апертура телескопа: збільшити на 10' }).click()
  await expect(f).toHaveValue('140')
  await page.getByRole('button', { name: 'Апертура телескопа: зменшити на 10' }).click()
  await expect(f).toHaveValue('130')
  await setNumber(page, 'Апертура телескопа', '400')
  await expect(page.getByRole('button', { name: 'Апертура телескопа: збільшити на 10' })).toBeDisabled()
  await setNumber(page, 'Апертура телескопа', '50')
  await expect(page.getByRole('button', { name: 'Апертура телескопа: зменшити на 10' })).toBeDisabled()
})

test('an arrow snaps a non-multiple value to the step', async ({ page }) => {
  await setNumber(page, 'Апертура телескопа', '137')
  await page.getByRole('button', { name: 'Апертура телескопа: збільшити на 10' }).click()
  await expect(numberField(page, 'Апертура телескопа')).toHaveValue('150')
})

test('slider and number field stay in sync', async ({ page }) => {
  await slider(page, 'Фокус телескопа').fill('1000')
  await expect(numberField(page, 'Фокус телескопа')).toHaveValue('1000')
  await setNumber(page, 'Фокус телескопа', '800')
  await expect(slider(page, 'Фокус телескопа')).toHaveValue('800')
})

test('calculated values react to changes', async ({ page }) => {
  const mag = page.getByText('Збільшення', { exact: true }).locator('xpath=ancestor::div[1]')
  await expect(mag).toContainText('26×')
  await setNumber(page, 'Фокус окуляра', '10')
  await expect(mag).toContainText('65×')
})

test('over-magnification warning', async ({ page }) => {
  await setNumber(page, 'Апертура телескопа', '50')
  await setNumber(page, 'Фокус телескопа', '1000')
  await setNumber(page, 'Фокус окуляра', '4')
  await expect(page.getByText('Збільшення перевищує корисну межу')).toBeVisible()
})

test('info tip opens, explains the term and closes on Esc', async ({ page }) => {
  const trigger = page.getByRole('button', { name: 'Що таке: Шкала Бортла' })
  await trigger.focus()
  const tip = page.getByRole('tooltip')
  await expect(tip).toContainText('світлового забруднення')
  await page.keyboard.press('Escape')
  await expect(tip).toHaveCount(0)
})

test('info tip stays inside the viewport', async ({ page }) => {
  const btn = page.getByRole('button', { name: 'Що таке: Макс. корисне збільшення' })
  await btn.scrollIntoViewIfNeeded()
  await btn.hover()
  const box = await page.getByRole('tooltip').boundingBox()
  const vp = page.viewportSize()!
  expect(box!.x).toBeGreaterThanOrEqual(0)
  expect(box!.y).toBeGreaterThanOrEqual(0)
  expect(box!.x + box!.width).toBeLessThanOrEqual(vp.width)
  expect(box!.y + box!.height).toBeLessThanOrEqual(vp.height)
})

test('category and object selection', async ({ page }) => {
  await page.getByRole('tab', { name: 'Планети' }).click()
  await expect(page.getByRole('button', { name: 'Місяць' })).toBeVisible()
  await page.getByRole('button', { name: 'Юпітер' }).click()
  await expect(page.getByRole('img', { name: /Юпітер/ })).toBeVisible()
  await page.getByRole('tab', { name: 'Deep Sky' }).click()
  await expect(page.getByRole('button', { name: 'M31 Андромеда' })).toHaveAttribute('aria-pressed', 'true')
})

test('the eyepiece image changes with parameters and object', async ({ page }) => {
  const base = await canvasHash(page)
  await setNumber(page, 'Фокус окуляра', '6')
  await expect.poll(() => canvasHash(page)).not.toBe(base)

  await setNumber(page, 'Фокус окуляра', '25')
  await page.getByRole('tab', { name: 'Планети' }).click()
  await page.getByRole('button', { name: 'Місяць' }).click()
  const moon = await canvasHash(page)
  await page.getByRole('tab', { name: 'Deep Sky' }).click()
  await expect.poll(() => canvasHash(page)).not.toBe(moon)
})

test('photo credit shows author and license', async ({ page }) => {
  await page.getByRole('tab', { name: 'Планети' }).click()
  await page.getByRole('button', { name: 'Місяць' }).click()
  await expect(page.getByText(/Знімок:/)).toContainText('Gregory H. Revera')
  await expect(page.getByRole('link', { name: 'CC BY-SA 3.0' })).toBeVisible()
})

test('warns when the object is tiny in the field or hidden by light pollution', async ({ page }) => {
  await page.getByRole('tab', { name: 'Планети' }).click()
  await page.getByRole('button', { name: 'Юпітер' }).click()
  await expect(page.getByText(/Об’єкт дуже малий у полі/)).toBeVisible()
  await page.getByRole('tab', { name: 'Deep Sky' }).click()
  await setNumber(page, 'Шкала Бортла', '9')
  await expect(page.getByText(/майже не видно/)).toBeVisible()
})

test('no vertical page scroll on a laptop screen', async ({ page }) => {
  const overflow = await page.evaluate(() => ({
    doc: document.documentElement.scrollHeight - window.innerHeight,
    main: (() => {
      const m = document.querySelector('main')!
      return m.scrollHeight - m.clientHeight
    })(),
  }))
  expect(overflow.doc).toBeLessThanOrEqual(1)
  expect(overflow.main).toBeLessThanOrEqual(1)
})

test('pointer cursor on clickable elements', async ({ page }) => {
  const cursor = (sel: string) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).cursor)
  expect(await cursor('header a')).toBe('pointer')
  expect(await cursor('[role=tab]')).toBe('pointer')
  expect(await cursor('input[type=range]')).toBe('pointer')
})

test.describe('shareable state', () => {
  test('URL reflects settings and a shared link restores them', async ({ page }) => {
    await page.goto('/#/simulator?ap=200&fl=1200&ep=10&b=3&o=m31')
    await expect(page.getByRole('textbox', { name: /Апертура/ })).toHaveValue('200')
    await expect(page.getByRole('textbox', { name: /Бортл/ })).toHaveValue('3')
    await expect(page).toHaveURL(/ap=200&fl=1200&ep=10&b=3.*o=m31/)
  })

  test('settings persist across reload', async ({ page }) => {
    await page.goto('/#/simulator')
    const ap = page.getByRole('textbox', { name: /Апертура/ })
    await ap.fill('250')
    await ap.press('Enter')
    await page.goto('/#/simulator')
    await page.reload()
    await expect(page.getByRole('textbox', { name: /Апертура/ })).toHaveValue('250')
  })

  test('presets can be saved, applied and deleted', async ({ page }) => {
    await page.goto('/#/simulator?ap=150')
    await page.getByLabel('Назва налаштування').fill('Мій тест')
    await page.getByRole('button', { name: 'Зберегти' }).click()
    const ap = page.getByRole('textbox', { name: /Апертура/ })
    await ap.fill('300')
    await ap.press('Enter')
    await page.getByRole('button', { name: /^Мій тест/ }).click()
    await expect(page.getByRole('textbox', { name: /Апертура/ })).toHaveValue('150')
    await page.getByRole('button', { name: 'Видалити: Мій тест' }).click()
    await expect(page.getByRole('button', { name: /^Мій тест/ })).toHaveCount(0)
  })

  test('copy link button gives feedback', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto('/#/simulator')
    await page.getByRole('button', { name: 'Копіювати посилання' }).click()
    await expect(page.getByRole('button', { name: 'Скопійовано' })).toBeVisible()
  })
})

test('quiz answers persist across reload', async ({ page }) => {
  await page.goto('/#/recommender')
  await page.getByRole('button', { name: /Приватний двір/ }).click()
  await page.reload()
  await expect(page.getByRole('button', { name: /Універсальний/ })).toBeVisible()
})

test('Barlow lens doubles magnification and the new stats are shown', async ({ page }) => {
  await page.goto('/#/simulator?ap=130&fl=650&ep=25&af=52&bl=1')
  await expect(page.getByText('26×', { exact: true })).toBeVisible()
  await expect(page.getByText('Межа Доуза')).toBeVisible()
  await page.getByRole('group', { name: 'Лінза Барлоу' }).getByRole('button', { name: '2×' }).click()
  await expect(page.getByText('52×', { exact: true })).toBeVisible()
  await expect(page).toHaveURL(/bl=2/)
})

test('eyepiece type and seeing change the sky', async ({ page }) => {
  await page.goto('/#/simulator?o=jupiter&ap=200&fl=1500&ep=5')
  await expect(page.locator('canvas')).toBeVisible()
  const before = await canvasHash(page)
  await page.getByRole('group', { name: 'Сінг (атмосфера)' }).getByRole('button', { name: '5' }).click()
  await expect.poll(() => canvasHash(page)).not.toBe(before)
  await page.getByLabel('Тип окуляра').selectOption('82')
  await expect(page).toHaveURL(/af=82/)
})

test.describe('sky realism', () => {
  test('new deep-sky objects render with credits', async ({ page }) => {
    for (const [id, author] of [
      ['m45', /Palomar/],
      ['dc', /Stephen Rahn/],
      ['m57', /Hubble Heritage/],
    ] as const) {
      await page.goto(`/#/simulator?o=${id}&ap=200&fl=1000&ep=${id === 'm57' ? 6 : 25}&b=2`)
      await expect(page.getByRole('link', { name: author })).toBeVisible()
      await expect(page.locator('canvas')).toBeVisible()
    }
  })

  test('Moon phase slider appears only for the Moon and changes the picture', async ({ page }) => {
    await page.goto('/#/simulator?o=starfield')
    await expect(page.getByRole('textbox', { name: /Фаза Місяця/ })).toHaveCount(0)
    await page.goto('/#/simulator?o=moon&ap=100&fl=600&ep=25')
    await expect(page.getByRole('textbox', { name: /Фаза Місяця/ })).toBeVisible()
    await expect(page.getByText('Повня')).toBeVisible()
    const full = await canvasHash(page)
    const age = page.getByRole('textbox', { name: /Фаза Місяця/ })
    await age.fill('7')
    await age.press('Enter')
    await expect(page.getByText('Перша чверть')).toBeVisible()
    await expect.poll(() => canvasHash(page)).not.toBe(full)
  })

  test('unadapted eye lowers the limiting magnitude', async ({ page }) => {
    await page.goto('/#/simulator')
    const limit = page.getByText(/гранична величина [\d.]+ m/)
    const before = await limit.textContent()
    await page.getByRole('switch', { name: /Око адаптоване/ }).uncheck()
    await expect(limit).not.toHaveText(before ?? '')
    await expect(page).toHaveURL(/da=0/)
  })

  test('drift toggle moves the sky and resets when stopped', async ({ page }) => {
    await page.goto('/#/simulator?o=jupiter&ap=200&fl=1500&ep=5')
    const before = await canvasHash(page)
    await page.getByRole('button', { name: /Показати дрейф/ }).click()
    await expect.poll(() => canvasHash(page), { timeout: 8000 }).not.toBe(before)
    await page.getByRole('button', { name: 'Зупинити дрейф' }).click()
    await expect.poll(() => canvasHash(page)).toBe(before)
  })
})

test('city picker sets the Bortle class', async ({ page }) => {
  await page.goto('/#/simulator?b=2')
  await page.getByLabel('Підібрати Бортл за містом').selectOption('Київ')
  await expect(page.getByRole('textbox', { name: /Бортл/ })).toHaveValue('8')
})

test('accuracy notice is visible, expands, and does not break the layout', async ({ page }) => {
  const notice = page.getByTestId('accuracy-notice')
  await expect(notice).toContainText('орієнтир, а не фотографія')
  await expect(notice.getByText(/майже безбарвні/)).toBeHidden()
  await notice.getByText('Докладніше про точність').click()
  await expect(notice.getByText(/майже безбарвні/)).toBeVisible()
  await expect(notice.getByText(/Реальні знімки показано в масштабі/)).toBeVisible()
})
