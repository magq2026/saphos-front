// src/services/apiLocalSolicitud.js
import axios from 'axios'
export default axios.create({
  baseURL: 'http://192.168.91.21:8080/api/solicitudes',
  headers: {'Content-Type': 'application/json'}
})
