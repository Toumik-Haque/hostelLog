import axios from 'axios'

const rawBase =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? 'https://hostellog-api.onrender.com/api' : 'http://localhost:5000/api')
const cleanBase = rawBase.replace(/\/+$/, '')

const api = axios.create({
  baseURL: cleanBase.endsWith('/api') ? cleanBase : `${cleanBase}/api`
})

export default api
