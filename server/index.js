
import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Configure allowed frontend origins
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  ...(process.env.FRONTEND_URL || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
]

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true)
      }

      console.error('Blocked CORS origin:', origin)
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
    railRadarConfigured: Boolean(
      process.env.RAILRADAR_API_KEY
    ),
  })
})

// Fetch live train running status
app.get('/api/trains/:number/live', async (req, res) => {
  try {
    const { number } = req.params
    const { date } = req.query

    // Validate train number
    if (!/^[0-9A-Za-z\s_/-]{1,20}$/.test(number)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid train number.',
      })
    }

    // Validate date format
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({
        success: false,
        message:
          'A valid journey start date (YYYY-MM-DD) is required.',
      })
    }

    // Validate actual calendar date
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

    // Check API key configuration
    if (!process.env.RAILRADAR_API_KEY) {
      return res.status(500).json({
        success: false,
        message: 'RailRadar API key is not configured.',
      })
    }

    // Build RailRadar API URL
    const apiUrl = new URL(
      `https://api.railradar.in/v1/trains/${encodeURIComponent(number)}/live`
    )

    apiUrl.searchParams.set('date', date)
    apiUrl.searchParams.set('authoritative', 'true')

    // Fetch live train information
    const response = await fetch(apiUrl, {
      headers: {
        Authorization: `Bearer ${process.env.RAILRADAR_API_KEY}`,
        Accept: 'application/json',
      },
    })

    const data = await response.json()

    if (!response.ok) {
      console.error(
        'RailRadar response status:',
        response.status
      )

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
    console.error('Underlying cause:', error.cause?.message)

    return res.status(502).json({
      success: false,
      message: 'Unable to retrieve live train information.',
    })
  }
})

// Start backend server
app.listen(PORT, () => {
  console.log(`Fog Mode backend running on port ${PORT}`)
})
