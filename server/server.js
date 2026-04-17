const express = require('express')
const cors = require('cors')
const bcrypt = require('bcryptjs')
const initDb = require('./initDb')
const db = require('./db')

const app = express()
const PORT = 3000

app.use(cors())
app.use(express.json())

function run(query, params = []) {
  return new Promise((resolve, reject) => {
    db.run(query, params, function (err) {
      if (err) reject(err)
      else resolve(this)
    })
  })
}

function get(query, params = []) {
  return new Promise((resolve, reject) => {
    db.get(query, params, (err, row) => {
      if (err) reject(err)
      else resolve(row)
    })
  })
}

function all(query, params = []) {
  return new Promise((resolve, reject) => {
    db.all(query, params, (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
}

const loginRegex = /^[A-Za-z0-9]{6,}$/
const passwordRegex = /^.{8,}$/
const fullNameRegex = /^[А-Яа-яЁё\s]+$/
const phoneRegex = /^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const dateRegex = /^\d{2}\.\d{2}\.\d{4}$/

const allowedPaymentMethods = [
  'Наличными',
  'Переводом по номеру телефона'
]

const allowedStatuses = [
  'Новая',
  'Идет обучение',
  'Обучение завершено'
]

app.get('/', (req, res) => {
  res.json({ message: 'Server is running' })
})

app.post('/api/register', async (req, res) => {
  try {
    const { login, password, full_name, phone, email } = req.body

    if (!login || !password || !full_name || !phone || !email) {
      return res.status(400).json({ message: 'Все поля обязательны для заполнения' })
    }

    if (!loginRegex.test(login)) {
      return res.status(400).json({
        message: 'Логин должен содержать только латиницу и цифры, минимум 6 символов'
      })
    }

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message: 'Пароль должен содержать минимум 8 символов'
      })
    }

    if (!fullNameRegex.test(full_name)) {
      return res.status(400).json({
        message: 'ФИО должно содержать только кириллицу и пробелы'
      })
    }

    if (!phoneRegex.test(phone)) {
      return res.status(400).json({
        message: 'Телефон должен быть в формате 8(XXX)XXX-XX-XX'
      })
    }

    if (!emailRegex.test(email)) {
      return res.status(400).json({
        message: 'Некорректный email'
      })
    }

    const existingLogin = await get(`SELECT id FROM users WHERE login = ?`, [login])
    if (existingLogin) {
      return res.status(400).json({ message: 'Пользователь с таким логином уже существует' })
    }

    const existingEmail = await get(`SELECT id FROM users WHERE email = ?`, [email])
    if (existingEmail) {
      return res.status(400).json({ message: 'Пользователь с таким email уже существует' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    await run(
      `INSERT INTO users (login, password, full_name, phone, email, role)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [login, hashedPassword, full_name, phone, email, 'user']
    )

    return res.status(201).json({ message: 'Пользователь успешно зарегистрирован' })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Ошибка сервера при регистрации' })
  }
})

app.post('/api/login', async (req, res) => {
  try {
    const { login, password } = req.body

    if (!login || !password) {
      return res.status(400).json({ message: 'Введите логин и пароль' })
    }

    const user = await get(`SELECT * FROM users WHERE login = ?`, [login])

    if (!user) {
      return res.status(400).json({ message: 'Неверный логин или пароль' })
    }

    const isPasswordValid = await bcrypt.compare(password, user.password)

    if (!isPasswordValid) {
      return res.status(400).json({ message: 'Неверный логин или пароль' })
    }

    return res.json({
      id: user.id,
      login: user.login,
      full_name: user.full_name,
      email: user.email,
      phone: user.phone,
      role: user.role
    })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Ошибка сервера при авторизации' })
  }
})

app.get('/api/courses', async (req, res) => {
  try {
    const courses = await all(`SELECT * FROM courses ORDER BY id ASC`)
    return res.json(courses)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Ошибка сервера при получении курсов' })
  }
})

app.post('/api/applications', async (req, res) => {
  try {
    const { user_id, course_id, start_date, payment_method } = req.body

    if (!user_id || !course_id || !start_date || !payment_method) {
      return res.status(400).json({ message: 'Все поля заявки обязательны' })
    }

    if (!dateRegex.test(start_date)) {
      return res.status(400).json({ message: 'Дата должна быть в формате ДД.ММ.ГГГГ' })
    }

    if (!allowedPaymentMethods.includes(payment_method)) {
      return res.status(400).json({ message: 'Некорректный способ оплаты' })
    }

    const user = await get(`SELECT id FROM users WHERE id = ?`, [user_id])
    if (!user) {
      return res.status(404).json({ message: 'Пользователь не найден' })
    }

    const course = await get(`SELECT id FROM courses WHERE id = ?`, [course_id])
    if (!course) {
      return res.status(404).json({ message: 'Курс не найден' })
    }

    await run(
      `INSERT INTO applications (user_id, course_id, start_date, payment_method, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user_id, course_id, start_date, payment_method, 'Новая', new Date().toISOString()]
    )

    return res.status(201).json({ message: 'Заявка успешно создана' })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Ошибка сервера при создании заявки' })
  }
})

app.get('/api/applications/:userId', async (req, res) => {
  try {
    const { userId } = req.params

    const applications = await all(
      `SELECT 
         a.id,
         a.user_id,
         a.course_id,
         a.start_date,
         a.payment_method,
         a.status,
         a.created_at,
         c.title AS course_title,
         r.text AS review_text,
         r.created_at AS review_created_at
       FROM applications a
       JOIN courses c ON a.course_id = c.id
       LEFT JOIN reviews r ON a.id = r.application_id
       WHERE a.user_id = ?
       ORDER BY a.id DESC`,
      [userId]
    )

    return res.json(applications)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Ошибка сервера при получении заявок' })
  }
})

app.post('/api/reviews', async (req, res) => {
  try {
    const { user_id, application_id, text } = req.body

    if (!user_id || !application_id || !text || !text.trim()) {
      return res.status(400).json({ message: 'Все поля отзыва обязательны' })
    }

    const application = await get(
      `SELECT * FROM applications WHERE id = ? AND user_id = ?`,
      [application_id, user_id]
    )

    if (!application) {
      return res.status(404).json({ message: 'Заявка не найдена' })
    }

    if (application.status !== 'Обучение завершено') {
      return res.status(400).json({
        message: 'Оставить отзыв можно только после завершения обучения'
      })
    }

    const existingReview = await get(
      `SELECT id FROM reviews WHERE application_id = ?`,
      [application_id]
    )

    if (existingReview) {
      return res.status(400).json({ message: 'Отзыв для этой заявки уже существует' })
    }

    await run(
      `INSERT INTO reviews (user_id, application_id, text, created_at)
       VALUES (?, ?, ?, ?)`,
      [user_id, application_id, text.trim(), new Date().toISOString()]
    )

    return res.status(201).json({ message: 'Отзыв успешно добавлен' })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Ошибка сервера при добавлении отзыва' })
  }
})

app.get('/api/admin/applications', async (req, res) => {
  try {
    const applications = await all(
      `SELECT


a.id,
         a.start_date,
         a.payment_method,
         a.status,
         a.created_at,
         u.id AS user_id,
         u.full_name,
         u.login,
         u.email,
         u.phone,
         c.title AS course_title,
         r.text AS review_text
       FROM applications a
       JOIN users u ON a.user_id = u.id
       JOIN courses c ON a.course_id = c.id
       LEFT JOIN reviews r ON a.id = r.application_id
       ORDER BY a.id DESC`
    )

    return res.json(applications)
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Ошибка сервера при получении заявок администратора' })
  }
})

app.patch('/api/admin/applications/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    if (!status) {
      return res.status(400).json({ message: 'Статус обязателен' })
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({ message: 'Некорректный статус' })
    }

    const application = await get(`SELECT id FROM applications WHERE id = ?`, [id])

    if (!application) {
      return res.status(404).json({ message: 'Заявка не найдена' })
    }

    await run(`UPDATE applications SET status = ? WHERE id = ?`, [status, id])

    return res.json({ message: 'Статус заявки обновлен' })
  } catch (error) {
    console.error(error)
    return res.status(500).json({ message: 'Ошибка сервера при обновлении статуса' })
  }
})

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Сервер запущен на http://localhost:${PORT}`)
    })
  })
  .catch((error) => {
    console.error('Ошибка инициализации БД:', error)
  })