import React from 'react'
import DynamicForm from './components/DynamicForm'

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-3xl bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-semibold mb-4">Dynamic 20-Field Form</h1>
        <p className="text-sm text-slate-500 mb-4">All fields are defined in a single array and validated with a single generic function.</p>
        <DynamicForm />
      </div>
    </div>
  )
}
