
import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Configure allowed frontend origins.
// Add your deployed frontend URL to FRONTEND_URL when available.
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  ...(process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
]

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (e.g. server-to-server).
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      return callback(new Error('Origin not allowed by CORS'))
    },
  })
)

app.use(express.json())

// Backend health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Fog Mode backend is running!',
  })
})

// Check API key configuration without revealing it
app.get('/api/config-status', (req, res) => {
  res.json({
    success: true,
    railRadarConfigured: Boolean(process.env.RAILRADAR_API_KEY),
  })
})

// Fetch live train running status for a specific service date
app.get('/api/trains/:number/live', async (req, res) => {
  try {
    const { number } = req.params
    const { date } = req.query

    if (!/^[0-9A-Za-z\s_/-]{1,20}$/.test(number)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid train number.',
      })
    }

    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        success: false,
        message: 'A valid journey start date (YYYY-MM-DD) is required.',
      })
    }

    const parsedDate = new Date(`${date}T00:00:00Z`)

    if (
      Number.isNaN(parsedDate.getTime()) ||
      parsedDate.toISOString().slice(0, 10) !== date
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid calendar date.',
      })
    }

    if (!process.env.RAILRADAR_API_KEY) {
      return res.status(500).json({
        success: false,
        message: 'RailRadar API key is not configured.',
      })
    }

    const apiUrl = new URL(
      `https://api.railradar.in/v1/trains/${encodeURIComponent(number)}/live`
    )

    apiUrl.searchParams.set('date', date)
    apiUrl.searchParams.set('authoritative', 'true')

    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${process.env.RAILRADAR_API_KEY}`,
        Accept: 'application/json',
      },
    })

    const data = await response.json()

    if (!response.ok) {
      return res.status(response.status).json({
        success: false,
        message:
          data.message ||
          data.error?.message ||
          'Railway data provider request failed.',
        providerError: data.error || null,
      })
    }

    return res.json(data)
  } catch (error) {
    console.error('Live train API error:', error.message)

    if (error.message === 'Origin not allowed by CORS') {
      return res.status(403).json({
        success: false,
        message: 'This frontend origin is not allowed.',
      })
    }

    return res.status(502).json({
      success: false,
      message: 'Unable to retrieve live train information.',
    })
  }
})

app.listen(PORT, () => {
  console.log(`Fog Mode backend running on port ${PORT}`)
})
