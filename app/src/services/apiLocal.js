// src/services/apiLocal.js
import axios from 'axios'
export default axios.create({
  baseURL: 'http://192.168.91.21:8080/api/v1',
  headers: {'Content-Type': 'application/json'}
})