const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const cron = require('node-cron');
const nodemailer = require('nodemailer');
require('dotenv').config();

// Import services
const FormstackService = require('../shared/FormstackService.js').default;
const { USER_ROLES, RIDE_STATUS } = require('../shared/types.js');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3001;

// Initialize services
const formstackService = new FormstackService({
  apiUrl: process.env.FORMSTACK_API_URL,
  accessToken: process.env.FORMSTACK_ACCESS_TOKEN,
  formId: process.env.FORMSTACK_FORM_ID
});

// Initialize Firebase Admin
let admin = null;
if (process.env.FIREBASE_PROJECT_ID) {
  const admin = require('firebase-admin');
  const serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL
  };
  
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

// Middleware
app.use(helmet());
app.use(compression());
app.use(morgan('combined'));
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000', 'http://localhost:19006'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use('/api/', limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Email transporter setup
const emailTransporter = nodemailer.createTransporter({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Notification service
class NotificationService {
  static async sendEmail(to, subject, html) {
    try {
      if (!emailTransporter) {
        console.log('Mock email sent:', { to, subject, html });
        return;
      }

      await emailTransporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@eldrride.com.au',
        to,
        subject,
        html
      });
    } catch (error) {
      console.error('Error sending email:', error);
    }
  }

  static async sendRideReminder(ride) {
    const subject = 'EldrRide Reminder - Upcoming Trip';
    const html = `
      <h2>EldrRide Trip Reminder</h2>
      <p>Hello ${ride.riderName},</p>
      <p>This is a reminder for your upcoming trip:</p>
      <ul>
        <li><strong>Date:</strong> ${ride.pickupDate}</li>
        <li><strong>Time:</strong> ${ride.pickupTime}</li>
        <li><strong>Pickup:</strong> ${ride.pickupAddress}</li>
        <li><strong>Destination:</strong> ${ride.dropoffAddress}</li>
      </ul>
      <p>Please be ready 10 minutes before your scheduled pickup time.</p>
      <p>If you need to make any changes, please contact us immediately.</p>
      <p>Thank you for choosing EldrRide!</p>
    `;

    await this.sendEmail(ride.riderEmail, subject, html);
  }

  static async sendDriverAssignment(ride) {
    const subject = 'EldrRide - New Trip Assignment';
    const html = `
      <h2>New Trip Assignment</h2>
      <p>Hello ${ride.driverName},</p>
      <p>You have been assigned a new trip:</p>
      <ul>
        <li><strong>Rider:</strong> ${ride.riderName}</li>
        <li><strong>Date:</strong> ${ride.pickupDate}</li>
        <li><strong>Time:</strong> ${ride.pickupTime}</li>
        <li><strong>Pickup:</strong> ${ride.pickupAddress}</li>
        <li><strong>Destination:</strong> ${ride.dropoffAddress}</li>
        <li><strong>Special Requirements:</strong> ${ride.specialRequirements || 'None'}</li>
      </ul>
      <p>Please confirm your acceptance in the driver portal.</p>
    `;

    await this.sendEmail(ride.driverEmail, subject, html);
  }

  static async sendRideCancellation(ride) {
    const subject = 'EldrRide - Trip Cancelled';
    const html = `
      <h2>Trip Cancellation</h2>
      <p>Hello ${ride.riderName},</p>
      <p>Your trip scheduled for ${ride.pickupDate} at ${ride.pickupTime} has been cancelled.</p>
      <p>If you need to book a new trip, please visit our platform.</p>
      <p>Thank you for understanding.</p>
    `;

    await this.sendEmail(ride.riderEmail, subject, html);
  }
}

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    if (!admin) {
      // Mock authentication for development
      req.user = { uid: 'mock_user', role: req.headers['x-user-role'] || 'rider' };
      return next();
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    return res.status(403).json({ error: 'Invalid token' });
  }
};

// Role-based authorization middleware
const requireRole = (roles) => {
  return (req, res, next) => {
    const userRole = req.user?.role || req.headers['x-user-role'];
    
    if (!userRole || !roles.includes(userRole)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    
    next();
  };
};

// API Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date().toISOString(),
    service: 'EldrRide Backend'
  });
});

// Ride booking routes
app.post('/api/rides', authenticateToken, requireRole([USER_ROLES.RIDER, USER_ROLES.ADMIN]), async (req, res) => {
  try {
    const rideData = {
      ...req.body,
      riderId: req.user.uid,
      createdAt: new Date().toISOString()
    };

    const newRide = await formstackService.createSubmission(rideData);
    res.status(201).json(newRide);
  } catch (error) {
    console.error('Error creating ride:', error);
    res.status(500).json({ error: 'Failed to create ride booking' });
  }
});

app.get('/api/rides', authenticateToken, async (req, res) => {
  try {
    const userRole = req.user.role || req.headers['x-user-role'];
    const userId = req.user.uid;

    let rides;
    if (userRole === USER_ROLES.RIDER) {
      rides = await formstackService.getRidesByRider(userId);
    } else if (userRole === USER_ROLES.DRIVER) {
      rides = await formstackService.getRidesByDriver(userId);
    } else if (userRole === USER_ROLES.ADMIN) {
      rides = await formstackService.getSubmissions();
    } else {
      return res.status(403).json({ error: 'Invalid user role' });
    }

    res.json(rides);
  } catch (error) {
    console.error('Error fetching rides:', error);
    res.status(500).json({ error: 'Failed to fetch rides' });
  }
});

app.get('/api/rides/available', authenticateToken, requireRole([USER_ROLES.DRIVER, USER_ROLES.ADMIN]), async (req, res) => {
  try {
    const rides = await formstackService.getAvailableRides();
    res.json(rides);
  } catch (error) {
    console.error('Error fetching available rides:', error);
    res.status(500).json({ error: 'Failed to fetch available rides' });
  }
});

app.get('/api/rides/:id', authenticateToken, async (req, res) => {
  try {
    const ride = await formstackService.getSubmission(req.params.id);
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' });
    }
    res.json(ride);
  } catch (error) {
    console.error('Error fetching ride:', error);
    res.status(500).json({ error: 'Failed to fetch ride' });
  }
});

app.put('/api/rides/:id', authenticateToken, async (req, res) => {
  try {
    const ride = await formstackService.getSubmission(req.params.id);
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    const userRole = req.user.role || req.headers['x-user-role'];
    const userId = req.user.uid;

    // Check permissions
    if (userRole === USER_ROLES.RIDER && ride.riderId !== userId) {
      return res.status(403).json({ error: 'Unauthorized to modify this ride' });
    }

    const updatedRide = await formstackService.updateSubmission(req.params.id, req.body);
    res.json(updatedRide);
  } catch (error) {
    console.error('Error updating ride:', error);
    res.status(500).json({ error: 'Failed to update ride' });
  }
});

app.delete('/api/rides/:id', authenticateToken, requireRole([USER_ROLES.RIDER, USER_ROLES.ADMIN]), async (req, res) => {
  try {
    const ride = await formstackService.getSubmission(req.params.id);
    if (!ride) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    const userRole = req.user.role || req.headers['x-user-role'];
    const userId = req.user.uid;

    if (userRole === USER_ROLES.RIDER && ride.riderId !== userId) {
      return res.status(403).json({ error: 'Unauthorized to cancel this ride' });
    }

    await formstackService.deleteSubmission(req.params.id);
    
    // Send cancellation notification
    if (ride.riderEmail) {
      await NotificationService.sendRideCancellation(ride);
    }

    res.json({ message: 'Ride cancelled successfully' });
  } catch (error) {
    console.error('Error cancelling ride:', error);
    res.status(500).json({ error: 'Failed to cancel ride' });
  }
});

// Driver assignment routes
app.post('/api/rides/:id/assign', authenticateToken, requireRole([USER_ROLES.DRIVER, USER_ROLES.ADMIN]), async (req, res) => {
  try {
    const { driverId, driverName, driverPhone } = req.body;
    
    const updatedRide = await formstackService.assignDriverToRide(
      req.params.id, 
      driverId, 
      driverName, 
      driverPhone
    );

    // Send assignment notification
    if (updatedRide.riderEmail) {
      await NotificationService.sendDriverAssignment(updatedRide);
    }

    res.json(updatedRide);
  } catch (error) {
    console.error('Error assigning driver:', error);
    res.status(500).json({ error: 'Failed to assign driver' });
  }
});

app.put('/api/rides/:id/status', authenticateToken, requireRole([USER_ROLES.DRIVER, USER_ROLES.ADMIN]), async (req, res) => {
  try {
    const { status, ...additionalData } = req.body;
    const updatedRide = await formstackService.updateRideStatus(req.params.id, status, additionalData);
    res.json(updatedRide);
  } catch (error) {
    console.error('Error updating ride status:', error);
    res.status(500).json({ error: 'Failed to update ride status' });
  }
});

app.post('/api/rides/:id/complete', authenticateToken, requireRole([USER_ROLES.DRIVER, USER_ROLES.ADMIN]), async (req, res) => {
  try {
    const { actualPickupTime, actualDropoffTime, notes } = req.body;
    
    const updatedRide = await formstackService.completeRide(
      req.params.id,
      actualPickupTime,
      actualDropoffTime,
      notes
    );

    res.json(updatedRide);
  } catch (error) {
    console.error('Error completing ride:', error);
    res.status(500).json({ error: 'Failed to complete ride' });
  }
});

// Admin routes
app.get('/api/admin/rides', authenticateToken, requireRole([USER_ROLES.ADMIN]), async (req, res) => {
  try {
    const rides = await formstackService.getSubmissions();
    res.json(rides);
  } catch (error) {
    console.error('Error fetching all rides:', error);
    res.status(500).json({ error: 'Failed to fetch rides' });
  }
});

app.get('/api/admin/export', authenticateToken, requireRole([USER_ROLES.ADMIN]), async (req, res) => {
  try {
    const csvData = await formstackService.exportSubmissionsAsCSV();
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=eldrride-bookings.csv');
    res.send(csvData);
  } catch (error) {
    console.error('Error exporting data:', error);
    res.status(500).json({ error: 'Failed to export data' });
  }
});

// Notification routes
app.post('/api/notifications/send-reminders', authenticateToken, requireRole([USER_ROLES.ADMIN]), async (req, res) => {
  try {
    const upcomingRides = await formstackService.getUpcomingRides(1); // Next hour
    
    for (const ride of upcomingRides) {
      if (ride.riderEmail) {
        await NotificationService.sendRideReminder(ride);
      }
    }

    res.json({ 
      message: `Sent ${upcomingRides.length} reminders`,
      rides: upcomingRides.length
    });
  } catch (error) {
    console.error('Error sending reminders:', error);
    res.status(500).json({ error: 'Failed to send reminders' });
  }
});

// Scheduled tasks
// Send ride reminders every hour
cron.schedule('0 * * * *', async () => {
  try {
    console.log('Running scheduled reminder task...');
    const upcomingRides = await formstackService.getUpcomingRides(1);
    
    for (const ride of upcomingRides) {
      if (ride.riderEmail) {
        await NotificationService.sendRideReminder(ride);
        console.log(`Sent reminder for ride ${ride.id} to ${ride.riderEmail}`);
      }
    }
    
    console.log(`Sent ${upcomingRides.length} reminders`);
  } catch (error) {
    console.error('Error in scheduled reminder task:', error);
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`EldrRide Backend Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Formstack Service: ${formstackService.useMockData ? 'Mock Mode' : 'Live Mode'}`);
});

module.exports = app;