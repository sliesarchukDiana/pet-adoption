import axios from 'axios'

export const httpClient = axios.create({
    baseURL: 'https://dogapi.dog/api/v2',
    headers: {
        'Content-Type': 'application/json',
    },
    timeout: 10_000,
})