export const loginRegex = /^[A-Za-z0-9]{6,}$/
export const passwordRegex = /^.{8,}$/
export const fullNameRegex = /^[А-Яа-яЁё\s]+$/
export const phoneRegex = /^8\(\d{3}\)\d{3}-\d{2}-\d{2}$/
export const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
export const dateRegex = /^\d{2}\.\d{2}\.\d{4}$/

export function validateRegisterForm(form) {
  const errors = {}

  if (!form.login) errors.login = 'Введите логин'
  else if (!loginRegex.test(form.login)) {
    errors.login = 'Логин: латиница, цифры, минимум 6 символов'
  }

  if (!form.password) errors.password = 'Введите пароль'
  else if (!passwordRegex.test(form.password)) {
    errors.password = 'Пароль: минимум 8 символов'
  }

  if (!form.full_name) errors.full_name = 'Введите ФИО'
  else if (!fullNameRegex.test(form.full_name)) {
    errors.full_name = 'ФИО: только кириллица и пробелы'
  }

  if (!form.phone) errors.phone = 'Введите телефон'
  else if (!phoneRegex.test(form.phone)) {
    errors.phone = 'Формат: 8(XXX)XXX-XX-XX'
  }

  if (!form.email) errors.email = 'Введите email'
  else if (!emailRegex.test(form.email)) {
    errors.email = 'Некорректный email'
  }

  return errors
}

export function validateLoginForm(form) {
  const errors = {}

  if (!form.login) errors.login = 'Введите логин'
  if (!form.password) errors.password = 'Введите пароль'

  return errors
}

export function validateApplicationForm(form) {
  const errors = {}

  if (!form.course_id) errors.course_id = 'Выберите курс'
  if (!form.start_date) errors.start_date = 'Введите дату начала'
  else if (!dateRegex.test(form.start_date)) {
    errors.start_date = 'Дата должна быть в формате ДД.ММ.ГГГГ'
  }

  if (!form.payment_method) errors.payment_method = 'Выберите способ оплаты'

  return errors
}