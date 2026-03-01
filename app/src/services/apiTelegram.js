// src/services/apiTelegram.js
import axios from 'axios'
export default axios.create({
  baseURL: 'https://6763397fbaba.ngrok-free.app',
  headers: {'Content-Type': 'application/json'}
})
// export default axios.create({
//   baseURL: 'https://cb909b50cec3.ngrok-free.app',
//   headers: {'Content-Type': 'application/json'}
// })