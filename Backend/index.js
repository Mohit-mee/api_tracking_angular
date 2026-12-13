import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3000;

const all_data=[{
    id: 1,
    statusCode: 502,
    status: 'Bad Gateway',
    endpoint: 'api/v1/mohit',
    latencyMs: '100',
    service: 'Mohit API',
    method: 'GET',
    description: 'Returns a greeting message and the current timestamp.'
},
{
    id: 2,
    statusCode: 200,
    status: 'OK',
    latencyMs: '50',
    service: 'All Data API',
    endpoint: 'api/v1/all_data',
    method: 'GET',
    description: 'Returns all API data.'
},
{
    id: 3,
    statusCode: 200,
    status: 'OK',
    latencyMs: '30',
    service: 'Login API',
    endpoint: 'api/v1/login',
    method: 'POST',
    description: 'Handles user login and returns success or failure message.'
}];
// Allow requests from your Angular app
app.use(cors({ origin: 'http://localhost:4200' }));
app.use(express.json());

app.get('/mohit', (req, res) => {
  res.json({
    message: 'Hello! Your first Node.js API is live.',
    timestamp: new Date().toISOString()
  });
});
app.get('/all_data', (req, res) => {
  res.json(all_data);
});

app.post('/login', (req, res) => {
    if(req.body.email === 'mohit@me.com' && req.body.password === 'password') {
        res.json({ success: true, message: 'Login successful' });
    }
    else{
        res.status(401).json({ success: false, message: 'Invalid credentials', salah: 'farh la hun'});
    }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});