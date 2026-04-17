
const bcrypt = require('bcryptjs')
const db = require('./db')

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

async function initDb() {
  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      login TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL,
      full_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      role TEXT NOT NULL DEFAULT 'user'
    )
  `)

  await run(`
    CREATE TABLE IF NOT EXISTS courses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL UNIQUE
    )
  `)

  await run(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      course_id INTEGER NOT NULL,
      start_date TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Новая',
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (course_id) REFERENCES courses(id)
    )
  `)

  await run(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      application_id INTEGER NOT NULL UNIQUE,
      text TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (application_id) REFERENCES applications(id)
    )
  `)

  const courses = [
    'Основы алгоритмизации и программирования',
    'Основы веб-дизайна',
    'Основы проектирования баз данных'
  ]

  for (const title of courses) {
    const existingCourse = await get(`SELECT id FROM courses WHERE title = ?`, [title])
    if (!existingCourse) {
      await run(`INSERT INTO courses (title) VALUES (?)`, [title])
    }
  }

  const admin = await get(`SELECT id FROM users WHERE login = ?`, ['Admin'])
  if (!admin) {
    const hashedPassword = await bcrypt.hash('KorokNET', 10)

    await run(
      `INSERT INTO users (login, password, full_name, phone, email, role)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        'Admin',
        hashedPassword,
        'Администратор',
        '8(000)000-00-00',
        'admin@local.ru',
        'admin'
      ]
    )
  }

  console.log('База данных инициализирована')
}

module.exports = initDb