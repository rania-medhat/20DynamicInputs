import React, { useState } from 'react'

const initialFields = [
  { name: 'firstName', label: 'First name', type: 'text', validation: { required: true, minLength: 2 } },
  { name: 'lastName', label: 'Last name', type: 'text', validation: { required: true, minLength: 2 } },
  { name: 'email', label: 'Email', type: 'email', validation: { required: true, pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ } },
  { name: 'age', label: 'Age', type: 'number', validation: { required: true, min: 1, max: 130 } },
  { name: 'phone', label: 'Phone', type: 'tel', validation: { required: true, pattern: /^\+?[0-9\-\s]{7,20}$/ } },
  { name: 'address', label: 'Address', type: 'text', validation: { required: false } },
  { name: 'city', label: 'City', type: 'text', validation: { required: false } },
  { name: 'state', label: 'State', type: 'text', validation: { required: false } },
  { name: 'zip', label: 'ZIP code', type: 'text', validation: { required: true, pattern: /^\d{4,10}$/ } },
  { name: 'country', label: 'Country', type: 'text', validation: { required: true } },
  { name: 'company', label: 'Company', type: 'text', validation: { required: false } },
  { name: 'jobTitle', label: 'Job title', type: 'text', validation: { required: false } },
  { name: 'website', label: 'Website', type: 'text', validation: { required: false, custom: (value) => {
      if (!value) return true
      try {
        const url = value.startsWith('http') ? value : `https://${value}`
        new URL(url)
        return true
      } catch { return 'Invalid URL' }
    } } },
  { name: 'linkedin', label: 'LinkedIn', type: 'text', validation: { required: false } },
  { name: 'github', label: 'GitHub', type: 'text', validation: { required: false } },
  { name: 'bio', label: 'Bio', type: 'textarea', validation: { required: false, maxLength: 500 } },
  { name: 'password', label: 'Password', type: 'password', validation: { required: true, minLength: 6 } },
  { name: 'confirmPassword', label: 'Confirm Password', type: 'password', validation: { required: true, custom: (value, values) => value === values.password || 'Passwords do not match' } },
  { name: 'dob', label: 'Date of birth', type: 'date', validation: { required: false } },
  { name: 'agree', label: 'Agree to terms', type: 'checkbox', validation: { required: true } }
]

function validateField(value, rules = {}, values = {}) {
  if (!rules) return null
  if (rules.required) {
    const empty = value === undefined || value === null || value === '' || (typeof value === 'boolean' && value === false)
    if (empty) return 'This field is required'
  }
  if (rules.minLength && typeof value === 'string') {
    if (value.length < rules.minLength) return `Minimum ${rules.minLength} characters`
  }
  if (rules.maxLength && typeof value === 'string') {
    if (value.length > rules.maxLength) return `Maximum ${rules.maxLength} characters`
  }
  if (rules.min !== undefined && value !== '') {
    const n = Number(value)
    if (Number.isNaN(n) || n < rules.min) return `Minimum value is ${rules.min}`
  }
  if (rules.max !== undefined && value !== '') {
    const n = Number(value)
    if (Number.isNaN(n) || n > rules.max) return `Maximum value is ${rules.max}`
  }
  if (rules.pattern && value !== '') {
    if (!rules.pattern.test(value)) return 'Invalid format'
  }
  if (typeof rules.custom === 'function') {
    const res = rules.custom(value, values)
    if (res !== true) return typeof res === 'string' ? res : 'Invalid value'
  }
  return null
}

export default function DynamicForm() {
  const [fields] = useState(initialFields)
  const initialValues = fields.reduce((acc, f) => {
    acc[f.name] = f.type === 'checkbox' ? false : ''
    return acc
  }, {})

  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (name, val) => {
    setValues(prev => ({ ...prev, [name]: val }))
    // validate on change for quick feedback
    const fieldDef = fields.find(f => f.name === name)
    const err = validateField(val, fieldDef.validation, { ...values, [name]: val })
    setErrors(prev => ({ ...prev, [name]: err }))
  }

  const validateAll = () => {
    const newErrors = {}
    fields.forEach(f => {
      const err = validateField(values[f.name], f.validation, values)
      if (err) newErrors[f.name] = err
    })
    setErrors(newErrors)
    return newErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(false)
    const newErrors = validateAll()
    if (Object.keys(newErrors).length === 0) {
      // success
      setSubmitted(true)
      console.log('Form submitted', values)
      // For demo keep values; in real app send to API
    } else {
      // focus first error field
      const first = Object.keys(newErrors)[0]
      const el = document.querySelector(`[name="${first}"]`)
      if (el && typeof el.focus === 'function') el.focus()
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map(field => {
          const value = values[field.name]
          const error = errors[field.name]
          const commonProps = {
            name: field.name,
            id: field.name,
            value: field.type === 'checkbox' ? undefined : value,
            onChange: (e) => {
              const v = field.type === 'checkbox' ? e.target.checked : e.target.value
              handleChange(field.name, v)
            },
            className: `block w-full rounded-md border p-2 ${error ? 'border-red-400' : 'border-slate-200'}`
          }

          return (
            <div key={field.name} className="flex flex-col">
              <label htmlFor={field.name} className="text-sm font-medium mb-1">{field.label}{field.validation?.required ? ' *' : ''}</label>
              {field.type === 'textarea' ? (
                <textarea {...commonProps} rows={4} />
              ) : field.type === 'checkbox' ? (
                <div className="flex items-center gap-2">
                  <input
                    {...commonProps}
                    checked={!!values[field.name]}
                    type="checkbox"
                  />
                  <label htmlFor={field.name} className="text-sm text-slate-600">{field.label}</label>
                </div>
              ) : (
                <input {...commonProps} type={field.type} />
              )}
              {error && <span className="mt-1 text-xs text-red-600">{error}</span>}
            </div>
          )
        })}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div>
          <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700">Submit</button>
        </div>
        {submitted && <div className="text-sm text-green-700">Form submitted successfully ✅</div>}
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-medium mb-2">Form values (debug)</h3>
        <pre className="bg-slate-100 rounded p-3 text-xs overflow-auto max-h-40">{JSON.stringify(values, null, 2)}</pre>
      </div>
    </form>
  )
}
