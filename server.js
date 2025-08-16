require('dotenv').config();
const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');

// Initialize Express app
const app = express();

// Enhanced Middleware Setup
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(bodyParser.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Database Connection
const mongoURI = process.env.MONGODB_URI || 'mongodb+srv://annirazzak:oJxuDSmflb2nHShq@cluster0.gdgay6b.mongodb.net/profile_builder?retryWrites=true&w=majority';

mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('Successfully connected to MongoDB'))
.catch(err => {
  console.error('MongoDB connection error:', err);
});

// Schemas
const userSchema = new mongoose.Schema({
  username: { 
    type: String, required: true, unique: true,
    minlength: 3, maxlength: 30, match: /^[a-zA-Z0-9_]+$/
  },
  email: { 
    type: String, required: true, unique: true,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  },
  password: { type: String, required: true, minlength: 8 },
  createdAt: { type: Date, default: Date.now }
});

const profileSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  firstName: { type: String, required: true, trim: true, maxlength: 50 },
  lastName: { type: String, required: true, trim: true, maxlength: 50 },
  email: { type: String, required: true, match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
  phone: { type: String, match: /^[0-9]{10,15}$/ },
  address: { type: String, maxlength: 200 },
  education: [{
    institution: { type: String, required: true, maxlength: 100 },
    degree: { type: String, required: true, maxlength: 100 },
    fieldOfStudy: { type: String, required: true, maxlength: 100 },
    startYear: { type: Number, required: true, min: 1900, max: new Date().getFullYear() },
    endYear: {
      type: Number,
      min: 1900,
      max: new Date().getFullYear() + 5,
      validate: {
        validator: function (value) { return value >= this.startYear; },
        message: 'End year must be >= start year'
      }
    }
  }],
  experience: [{
    company: { type: String, required: true, maxlength: 100 },
    position: { type: String, required: true, maxlength: 100 },
    startDate: { type: Date, required: true },
    endDate: {
      type: Date,
      validate: {
        validator: function (value) { return !value || value >= this.startDate; },
        message: 'End date must be after start date'
      }
    },
    description: { type: String, maxlength: 500 }
  }],
  skills: [{ type: String, maxlength: 50 }],
  createdAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Profile = mongoose.model('Profile', profileSchema);

// JWT Config
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

// Auth Middleware
const authenticate = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ success: false, error: 'Authentication required' });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ success: false, error: 'Invalid authentication' });
    }
    req.user = user;
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(401).json({ success: false, error: 'Invalid authentication token' });
  }
};

// API Router
const router = express.Router();

// Auth Routes
router.post('/auth/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ success: false, error: 'All fields are required' });
    }
    const existingUser = await User.findOne({ $or: [{ username }, { email }] });
    if (existingUser) {
      return res.status(409).json({ success: false, error: 'Username or email already exists' });
    }
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = new User({ username, email, password: hashedPassword });
    await user.save();

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      path: '/'
    });

    res.status(201).json({ success: true, message: 'User created successfully', user: { id: user._id, username: user.username, email: user.email } });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.post('/auth/signin', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Username and password are required' });
    }
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ success: false, error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    res.cookie('token', token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      path: '/'
    });

    res.json({ success: true, message: 'Logged in successfully', user: { id: user._id, username: user.username, email: user.email } });
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.post('/auth/signout', (req, res) => {
  res.clearCookie('token', { path: '/' });
  res.json({ success: true, message: 'Logged out successfully' });
});

router.get('/auth/me', authenticate, async (req, res) => {
  res.json({ success: true, user: { id: req.user._id, username: req.user.username, email: req.user.email } });
});

// Profile Routes
router.post('/profiles', authenticate, async (req, res) => {
  try {
    const profileData = { ...req.body, userId: req.user._id };
    const profile = new Profile(profileData);
    await profile.save();
    res.status(201).json({ success: true, profile });
  } catch (error) {
    console.error('Create profile error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.get('/profiles', authenticate, async (req, res) => {
  try {
    const profiles = await Profile.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, count: profiles.length, profiles });
  } catch (error) {
    console.error('Get profiles error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.get('/profiles/:id', authenticate, async (req, res) => {
  try {
    const profile = await Profile.findOne({ _id: req.params.id, userId: req.user._id });
    if (!profile) return res.status(404).json({ success: false, error: 'Profile not found' });
    res.json({ success: true, profile });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.put('/profiles/:id', authenticate, async (req, res) => {
  try {
    const profile = await Profile.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!profile) return res.status(404).json({ success: false, error: 'Profile not found' });
    res.json({ success: true, profile });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.delete('/profiles/:id', authenticate, async (req, res) => {
  try {
    const profile = await Profile.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!profile) return res.status(404).json({ success: false, error: 'Profile not found' });
    res.json({ success: true, message: 'Profile deleted successfully' });
  } catch (error) {
    console.error('Delete profile error:', error);
    res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

// Mount API routes
app.use('/api', router);

// Client-side routing fallback (fixed)
app.get(/.*/, (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error Handling
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// Server Startup
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Handle process events
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  server.close(() => process.exit(1));
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  server.close(() => process.exit(1));
});
