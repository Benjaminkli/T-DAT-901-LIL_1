import axios from 'axios'

export const API_BASE_URL = 'https://api.cryptoviz.bryan-ferrando.fr'

export const instance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json'
  },
  withCredentials: true
})