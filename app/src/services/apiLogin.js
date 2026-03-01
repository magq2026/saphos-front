// src/services/apiLogin.js
// import axios from 'axios'

// export default axios.create({
//   baseURL: 'https://6763397fbaba.ngrok-free.app',
//   headers: {'Content-Type': 'application/json'}
// })

// src/services/apiLogin.js
import axios from 'axios'
export default axios.create({
  baseURL: 'http://192.168.91.21:8080',
  headers: {'Content-Type': 'application/json'}
})
