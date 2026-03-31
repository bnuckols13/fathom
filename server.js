import 'dotenv/config'
import app from './api/index.js'

const PORT = process.env.PORT || 3334
app.listen(PORT, () => console.log(`Fathom API running on http://localhost:${PORT}`))
