const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const { initSocket } = require('./socket/socketServer');

dotenv.config();

const app = express();
const server = http.createServer(app);

try {
  initSocket(server);
} catch (e) {
  console.log("Socket system initialization failed/skipped: " + e.message);
}

// Global Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// DEBUG RE-ENABLED
app.use((req, res, next) => {
  let bodyToLog = { ...req.body };
  if (bodyToLog.profileImage) {
    bodyToLog.profileImage = '[BASE64_IMAGE_DATA_TRUNCATED]';
  }
  console.log(`[DEBUG] ${req.method} ${req.originalUrl} - BODY: ${JSON.stringify(bodyToLog)}`);
  next();
});

// Basic sanity route
app.get('/', (req, res) => {
  res.send('Event Staffing Platform API is running...');
});

// Main API Routers
const authRoutes = require('./routes/authRoutes');
const workerRoutes = require('./routes/workerRoutes');
const jobRoutes = require('./routes/jobRoutes');
const userRoutes = require('./routes/userRoutes');
const ratingRoutes = require('./routes/ratingRoutes');
const messageRoutes = require('./routes/messageRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const browseRoutes = require('./routes/browseRoutes');
const adminRoutes = require('./routes/adminRoutes'); // ADDED

// Since paymentRoutes might not be implemented, we check it inside a try block
const paymentRoutesExist = true; // Simplified as per context or existence check
let paymentRoutes;
try { paymentRoutes = require('./routes/paymentRoutes'); } catch (e) {}

app.use('/api/auth', authRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/browse', browseRoutes);
app.use('/api/admin', adminRoutes); // ADDED

if (paymentRoutes) app.use('/api/payments', paymentRoutes);

// Error Handling Middlewares
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, '0.0.0.0', () => {
  console.log('====================================');
  console.log(`🚀 BACKEND SERVER STARTING...`);
  console.log(`📡 Listening on 0.0.0.0:${PORT}`);
  console.log(`🔗 Local access: http://localhost:${PORT}`);
  // Dynamically detect local IP for mobile access
  const os = require('os');
  const networkInterfaces = os.networkInterfaces();
  Object.keys(networkInterfaces).forEach(name => {
    networkInterfaces[name].forEach(net => {
      if (net.family === 'IPv4' && !net.internal) {
        console.log(`🌎 Network access: http://${net.address}:${PORT}`);
      }
    });
  });
  console.log('====================================');
});

// Global Process Error Handlers
process.on('unhandledRejection', (err) => {
  console.error('[UNHANDLED REJECTION] 💥 Shutting down...', err.name, err.message);
  console.error(err.stack);
  // Give some time for logs to flush before exiting
  setTimeout(() => process.exit(1), 1000);
});

process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT EXCEPTION] 💥 Shutting down...', err.name, err.message);
  console.error(err.stack);
  process.exit(1);
});
