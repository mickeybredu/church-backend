const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();

// Enable CORS for all routes
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect('mongodb://churchadmin:Beeastero@ac-tmxxukz-shard-00-00.whr31rh.mongodb.net:27017,ac-tmxxukz-shard-00-01.whr31rh.mongodb.net:27017,ac-tmxxukz-shard-00-02.whr31rh.mongodb.net:27017/churchDB?ssl=true&replicaSet=atlas-to3gjn-shard-0&authSource=admin&retryWrites=true&w=majority&appName=ChurchCluster')
.then(() => console.log('✅ MongoDB Connected'))
.catch(err => console.log('❌ MongoDB Error:', err));

//Cloudinary Variables//

const cloudinary = require('cloudinary').v2;

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,  // Reads from Render env
    api_key: process.env.CLOUDINARY_API_KEY,        // Reads from Render env
    api_secret: process.env.CLOUDINARY_API_SECRET   // Reads from Render env
});

// ========== SCHEMAS ==========

// Announcements Schema
const announcementSchema = new mongoose.Schema({
    title: String, 
    content: String, 
    date: { type: String, default: () => new Date().toLocaleDateString() }, 
    createdAt: { type: Date, default: Date.now }
});
const Announcement = mongoose.model('Announcement', announcementSchema);

// Events Schema
const eventSchema = new mongoose.Schema({
    title: String, 
    poster: String, 
    date: String, 
    time: String, 
    description: String, 
    createdAt: { type: Date, default: Date.now }
});
const Event = mongoose.model('Event', eventSchema);

// Blogs Schema
const blogSchema = new mongoose.Schema({
    title: String,
    author: String,
    date: String,
    excerpt: String,
    readTime: { type: String, default: '5 min read' },
    content: { type: String, default: '' },
    image: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now }
});
const Blog = mongoose.model('Blog', blogSchema);

// Organizations Schema
const organizationSchema = new mongoose.Schema({
    name: String,
    icon: String,
    logoLarge: String,
    meeting: String,
    description: String,
    leader: String,
    location: String,
    email: String
});
const Organization = mongoose.model('Organization', organizationSchema);

// Leaders Schema
const leaderSchema = new mongoose.Schema({
    name: String, 
    title: String, 
    photo: String, 
    bio: String, 
    phone: String
});
const Leader = mongoose.model('Leader', leaderSchema);

// Advert Schema
const advertSchema = new mongoose.Schema({
    businessName: String, 
    flyer: String, 
    description: String, 
    products: [String], 
    phone: String, 
    whatsapp: String, 
    location: String, 
    website: String
});
const Advert = mongoose.model('Advert', advertSchema);

// Gallery Schema
const gallerySchema = new mongoose.Schema({
    worship: { type: Array, default: [] },
    events: { type: Array, default: [] },
    outreach: { type: Array, default: [] },
    youth: { type: Array, default: [] },
    missions: { type: Array, default: [] }
});
const Gallery = mongoose.model('Gallery', gallerySchema);

// YouTube Schema
const youtubeSchema = new mongoose.Schema({
    videoId: { type: String, default: '' },
    title: { type: String, default: 'Featured Message' }
});
const YouTube = mongoose.model('YouTube', youtubeSchema);

// Contact Submissions Schema
const contactSchema = new mongoose.Schema({
    name: { type: String, required: true },
    location: { type: String, default: '' },
    phone: { type: String, required: true },
    email: { type: String, default: '' },
    createdAt: { type: Date, default: Date.now }
});
const Contact = mongoose.model('Contact', contactSchema);

// Devotional Schema
const devotionalSchema = new mongoose.Schema({
    imageUrl: { type: String, required: true },
    title: { type: String, default: 'Daily Devotional' },
    date: { type: String, default: () => new Date().toLocaleDateString() },
    updatedAt: { type: Date, default: Date.now }
});
const Devotional = mongoose.model('Devotional', devotionalSchema);

// ============================================
// WEEKLY OUTLOOK SCHEMA
// ============================================
const weeklyOutlookSchema = new mongoose.Schema({
    pdfUrl: { type: String, required: true },
    title: { type: String, required: true },
    date: { type: String, default: () => new Date().toLocaleDateString() },
    description: { type: String, default: '' },
    updatedAt: { type: Date, default: Date.now }
});
const WeeklyOutlook = mongoose.model('WeeklyOutlook', weeklyOutlookSchema);

// ============================================
// ABOUT US SCHEMA
// ============================================
const aboutUsSchema = new mongoose.Schema({
    title: { type: String, default: 'About Us' },
    content: { type: String, default: '' },
    image1: { type: String, default: '' },
    image2: { type: String, default: '' },
    image3: { type: String, default: '' },
    image1Position: { type: String, default: 'right' },
    image2Position: { type: String, default: 'left' },
    image3Position: { type: String, default: 'right' },
    updatedAt: { type: Date, default: Date.now }
});
const AboutUs = mongoose.model('AboutUs', aboutUsSchema);

// ========== TITHE SYSTEM - SCHEMAS ==========

// Bible Classes Schema
const bibleClassSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  classLeader: String,
  leaderContact: String,
  createdAt: { type: Date, default: Date.now }
});

// Members Schema
const memberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  bibleClass: { type: String, required: true },
  sex: { type: String, enum: ['Male', 'Female', 'Other'] },
  ageGroup: String,
  classLeader: String,
  contact: String,
  profession: String,
  isActive: { type: Boolean, default: true },
  transferredToOld: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// Tithe Payments Schema
const tithePaymentSchema = new mongoose.Schema({
  memberName: { type: String, required: true },
  memberClass: { type: String, required: true },
  paymentAmount: { type: Number, required: true, min: 0 },
  paymentDate: { type: Date, required: true, default: Date.now },
  paymentMode: { type: String, enum: ['Cash', 'Momo', 'Cheque', 'Bank Transfer'] },
  source: { type: String, enum: ['admin', 'online'], default: 'admin' },
  receiptNo: String,
  receiptPrinted: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

// SMS Log Schema
const smsLogSchema = new mongoose.Schema({
  memberName: String,
  memberClass: String,
  paymentAmount: Number,
  paymentDate: Date,
  smsStatus: { type: String, enum: ['sent', 'failed', 'pending'] },
  errorMessage: String,
  timestamp: { type: Date, default: Date.now },
  source: String,
  isSelected: { type: Boolean, default: false },
  resentCount: { type: Number, default: 0 }
});

// Users Schema for tithe system
const titheUserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: String,
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'class_leader'], default: 'class_leader' },
  bibleClass: String,
  securityQuestion: String,
  securityAnswer: String,
  isTemporaryPassword: { type: Boolean, default: false },
  failedAttempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

// Receipt Log Schema
const receiptLogSchema = new mongoose.Schema({
  receiptNo: Number,
  receiptYear: Number,
  paidBy: String,
  bibleClass: String,
  paymentDate: Date,
  titheIds: [String],
  createdAt: { type: Date, default: Date.now }
});

// Old Members Schema
const oldMemberSchema = new mongoose.Schema({
  name: { type: String, required: true },
  bibleClass: String,
  sex: String,
  ageGroup: String,
  classLeader: String,
  contact: String,
  profession: String,
  transferredDate: { type: Date, default: Date.now },
  originalId: mongoose.Schema.Types.ObjectId
});

// Create models
const BibleClass = mongoose.model('BibleClass', bibleClassSchema);
const Member = mongoose.model('Member', memberSchema);
const TithePayment = mongoose.model('TithePayment', tithePaymentSchema);
const SMSLog = mongoose.model('SMSLog', smsLogSchema);
const TitheUser = mongoose.model('TitheUser', titheUserSchema);
const ReceiptLog = mongoose.model('ReceiptLog', receiptLogSchema);
const OldMember = mongoose.model('OldMember', oldMemberSchema);

// ========== ATTENDANCE SCHEMAS ==========

// Attendance Register Schema
const attendanceRegisterSchema = new mongoose.Schema({
  className: { type: String, required: true },
  memberName: { type: String, required: true },
  status: { type: String, enum: ['present', 'absent', 'sick', 'distance'], required: true },
  date: { type: Date, required: true, default: Date.now },
  markedBy: { type: String, required: true }, // username who marked
  createdAt: { type: Date, default: Date.now }
});

// Attendance Summary Schema (for quick stats)
const attendanceSummarySchema = new mongoose.Schema({
  className: { type: String, required: true },
  date: { type: Date, required: true },
  totalMembers: { type: Number, required: true },
  present: { type: Number, default: 0 },
  absent: { type: Number, default: 0 },
  sick: { type: Number, default: 0 },
  distance: { type: Number, default: 0 },
  maleCount: { type: Number, default: 0 },
  femaleCount: { type: Number, default: 0 },
  updatedAt: { type: Date, default: Date.now }
});

const AttendanceRegister = mongoose.model('AttendanceRegister', attendanceRegisterSchema);
const AttendanceSummary = mongoose.model('AttendanceSummary', attendanceSummarySchema);

// ========== AUDIT LOG SCHEMA ==========
const auditLogSchema = new mongoose.Schema({
  action: { type: String, required: true }, // LOGIN_SUCCESS, LOGIN_FAILED, LOGOUT, CREATE_MEMBER, EDIT_MEMBER, DELETE_MEMBER, CREATE_USER, EDIT_USER, DELETE_USER, UPLOAD_PAYMENTS, EDIT_PAYMENT, DELETE_PAYMENT
  entityType: { type: String }, // Member, User, Payment, Auth
  entityId: { type: String }, // MongoDB _id
  entityName: { type: String }, // Human-readable name
  user: { type: String, required: true }, // Username who performed action
  userRole: { type: String }, // admin or class_leader
  details: { type: mongoose.Schema.Types.Mixed }, // Flexible object for additional data
  ipAddress: { type: String },
  timestamp: { type: Date, default: Date.now }
});

const AuditLog = mongoose.model('AuditLog', auditLogSchema);


// ========== AUDIT LOG HELPER FUNCTIONS ==========

// Get client IP address from request
// ========== AUDIT LOG HELPER FUNCTIONS ==========

// Get client IP address from request
function getClientIp(req) {
  return req.headers['x-forwarded-for'] || 
         req.headers['x-real-ip'] ||
         req.connection?.remoteAddress || 
         req.socket?.remoteAddress || 
         req.ip ||
         'unknown';
}

// Main function to add audit log (FIXED for login)
async function addAuditLog(req, action, entityType, entityId, entityName, details = {}) {
  try {
    // Determine the username - special handling for login
    let username = details._userOverride || req.user?.username;
    
    // If still no username and this is a login action, try to get from request body
    if (!username && action === 'LOGIN_SUCCESS') {
      username = req.body?.username;
    }
    if (!username && action === 'LOGIN_FAILED') {
      username = req.body?.username;
    }
    
    // Final fallback
    username = username || 'unknown';
    
    // Remove override if present
    delete details._userOverride;
    
    const auditLog = new AuditLog({
      action: action,
      entityType: entityType,
      entityId: entityId,
      entityName: entityName || username,
      user: username,
      userRole: req.user?.role || (action === 'LOGIN_SUCCESS' ? 'admin' : 'unknown'),
      details: details,
      ipAddress: getClientIp(req)
    });
    await auditLog.save();
    
  } catch (error) {
    console.error('❌ Failed to save audit log:', error);
    // Don't throw error - audit logging shouldn't break main functionality
  }
}



// ========== AUDIT MIDDLEWARE (Non-invasive - wraps responses) ==========
// ========== AUDIT MIDDLEWARE (Fixed) ==========
app.use('/api/tithe', async (req, res, next) => {
  // Skip GET requests
  if (req.method === 'GET') return next();
  
  const originalJson = res.json;
  const startTime = Date.now();
  
  res.json = function(data) {
    const path = req.originalUrl;
    const method = req.method;
    let action = null;
    let entityType = null;
    let entityId = null;
    let entityName = null;
    let details = {};
    
    // === LOGIN ACTIONS ===
    if (path.includes('/auth/login')) {
      action = data.success ? 'LOGIN_SUCCESS' : 'LOGIN_FAILED';
      entityType = 'Auth';
      entityName = req.body.username;
      details = {
        success: data.success,
        role: data.role,
        duration: `${Date.now() - startTime}ms`
      };
    }
    
    // === MEMBER ACTIONS ===
   else if (path.includes('/members')) {
  entityType = 'Member';
  if (method === 'POST') {
    action = 'CREATE_MEMBER';
    entityId = data._id;
    entityName = req.body.name;
    details = { memberData: req.body };
  }
  else if (method === 'PUT') {
    action = 'EDIT_MEMBER';
    entityId = req.params.id;
    entityName = req.body.name;
    details = { changes: req.body };
  }
  else if (method === 'DELETE') {
    action = 'DELETE_MEMBER';
    entityId = req.params.id;
    // Capture deleted member details from response
    const deletedMember = data._deletedMember || {};
    entityName = deletedMember.name;
    details = { 
      memberName: deletedMember.name,
      bibleClass: deletedMember.bibleClass,
      contact: deletedMember.contact,
      profession: deletedMember.profession
    };
  }
}
    
    // === USER ACTIONS ===
    else if (path.includes('/auth/users')) {
      entityType = 'User';
      if (method === 'POST') {
        action = 'CREATE_USER';
        entityId = data._id;
        entityName = req.body.username;
        details = { username: req.body.username, role: req.body.role };
      }
      else if (method === 'PUT') {
        action = 'EDIT_USER';
        entityId = req.params.id;
        details = { changes: req.body };
      }
      else if (method === 'DELETE') {
        action = 'DELETE_USER';
        entityId = req.params.id;
        details = { response: data };
      }
    }
    
    // === PAYMENT ACTIONS ===
    else if (path.includes('/payments')) {
        entityType = 'Payment';
        if (method === 'POST' && path.includes('/upload')) {
            action = 'UPLOAD_PAYMENTS';
            const payments = req.body.payments || [];
            const paymentDetails = payments.map(p => ({
                memberName: p.memberName,
                amount: p.amount,
                mode: p.mode,
                class: p.memberClass
            }));
            details = {
                summary: {
                    paymentCount: payments.length,
                    totalAmount: payments.reduce((sum, p) => sum + (p.amount || 0), 0),
                    paymentDate: req.body.paymentDate
                },
                individualPayments: paymentDetails
            };
        }
        else if (method === 'PUT') {
            action = 'EDIT_PAYMENT';
            entityId = req.params.id;
            // Use the audit info from response
            const auditInfo = data._auditInfo || {};
            entityName = auditInfo.memberName; // Set entity name to member name
            details = { 
                memberName: auditInfo.memberName,
                memberClass: auditInfo.memberClass,
                oldAmount: auditInfo.oldAmount,
                newAmount: req.body.paymentAmount || auditInfo.newAmount
            };
        }
        else if (method === 'DELETE') {
            action = 'DELETE_PAYMENT';
            entityId = req.params.id;
            // Capture deleted payment details from response
            const deletedPayment = data._deletedPayment || {};
            entityName = deletedPayment.memberName;
            details = { 
                memberName: deletedPayment.memberName,
                memberClass: deletedPayment.memberClass,
                amount: deletedPayment.amount,
                paymentDate: deletedPayment.paymentDate,
                paymentMode: deletedPayment.paymentMode,
                receiptNo: deletedPayment.receiptNo
            };
        }
    }
    
    // Save audit log if we have an action AND data indicates success (or login attempt)
    if (action && (data.success !== false || path.includes('/auth/login'))) {
      // Call addAuditLog without await (fire and forget)
      addAuditLog(req, action, entityType, entityId, entityName, details).catch(console.error);
    }
    
    originalJson.call(this, data);
  };
  
  next();
});


// ========== FILE UPLOAD CONFIGURATION ==========

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const album = req.params.album || 'worship';
        const uploadPath = path.join(__dirname, '../Gallery', album);
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        const originalName = file.originalname;
        const safeName = originalName.replace(/[^a-zA-Z0-9.-]/g, '_');
        cb(null, safeName);
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed'));
        }
    }
});

// ========== GALLERY ROUTES ==========
app.get('/api/gallery', async (req, res) => {
    try {
        let gallery = await Gallery.findOne();
        if (!gallery) {
            gallery = new Gallery({});
            await gallery.save();
        }
        res.json(gallery);
    } catch (error) { 
        res.status(500).json({ error: error.message }); 
    }
});

app.put('/api/gallery', async (req, res) => {
    try {
        let gallery = await Gallery.findOne();
        if (gallery) {
            gallery.worship = req.body.worship || [];
            gallery.events = req.body.events || [];
            gallery.outreach = req.body.outreach || [];
            gallery.youth = req.body.youth || [];
            gallery.missions = req.body.missions || [];
            await gallery.save();
        } else {
            gallery = new Gallery(req.body);
            await gallery.save();
        }
        res.json(gallery);
    } catch (error) { 
        res.status(500).json({ error: error.message }); 
    }
});

// ============================================
// FILE UPLOAD CONFIGURATION WITH CLOUDINARY
// ============================================

const multer = require('multer');
const streamifier = require('streamifier');
const cloudinary = require('cloudinary').v2;

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Use memory storage instead of disk storage
const storage = multer.memoryStorage();

// Configure multer for file uploads
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit per file
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only image files are allowed (jpeg, jpg, png, gif, webp)'));
        }
    }
});

// ============================================
// UPLOAD ENDPOINT - CLOUDINARY VERSION
// ============================================

app.post('/api/upload/:album', upload.array('photos', 100), async (req, res) => {
    try {
        const album = req.params.album;
        const files = req.files;
        
        // Validate album name
        const validAlbums = ['worship', 'events', 'outreach', 'youth', 'missions'];
        if (!validAlbums.includes(album)) {
            return res.status(400).json({ error: 'Invalid album. Must be: worship, events, outreach, youth, missions' });
        }
        
        // Check if files were uploaded
        if (!files || files.length === 0) {
            return res.status(400).json({ error: 'No files uploaded' });
        }
        
        console.log(`Uploading ${files.length} files to ${album} album...`);
        
        const uploadedPhotos = [];
        const failedUploads = [];
        
        // Process each file
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            
            try {
                // Upload to Cloudinary
                const result = await new Promise((resolve, reject) => {
                    const uploadStream = cloudinary.uploader.upload_stream(
                        {
                            folder: `church-gallery/${album}`,
                            transformation: [
                                { quality: 'auto:good' },
                                { fetch_format: 'auto' },
                                { width: 1200, crop: 'limit' } // Limit max width
                            ],
                            allowed_formats: ['jpg', 'jpeg', 'png', 'gif', 'webp']
                        },
                        (error, result) => {
                            if (error) reject(error);
                            else resolve(result);
                        }
                    );
                    
                    streamifier.createReadStream(file.buffer).pipe(uploadStream);
                });
                
                // Get original filename without extension for title
                const originalName = path.basename(file.originalname, path.extname(file.originalname));
                
                uploadedPhotos.push({
                    url: result.secure_url,
                    public_id: result.public_id,
                    title: originalName,
                    date: new Date().toLocaleDateString(),
                    width: result.width,
                    height: result.height,
                    format: result.format,
                    size: file.size
                });
                
                console.log(`✓ Uploaded: ${originalName} (${result.secure_url})`);
                
            } catch (fileError) {
                console.error(`✗ Failed to upload: ${file.originalname}`, fileError.message);
                failedUploads.push({
                    filename: file.originalname,
                    error: fileError.message
                });
            }
        }
        
        // Update database with new photos
        let gallery = await Gallery.findOne();
        if (!gallery) {
            gallery = new Gallery({});
        }
        
        // Initialize album array if it doesn't exist
        if (!gallery[album]) {
            gallery[album] = [];
        }
        
        // Add new photos to the album (prepend to show newest first)
        gallery[album] = [...uploadedPhotos, ...gallery[album]];
        await gallery.save();
        
        // Send response
        res.json({
            success: true,
            message: `Uploaded ${uploadedPhotos.length} photo(s) to ${album} album`,
            uploaded: uploadedPhotos.length,
            failed: failedUploads.length,
            photos: uploadedPhotos,
            failedUploads: failedUploads,
            album: album
        });
        
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ 
            error: 'Upload failed', 
            message: error.message,
            details: error.stack
        });
    }
});


// ============================================
// DELETE PHOTO FROM CLOUDINARY
// ============================================

app.delete('/api/gallery/:album/:publicId', async (req, res) => {
    try {
        const { album, publicId } = req.params;
        
        // Delete from Cloudinary
        const result = await cloudinary.uploader.destroy(publicId);
        
        if (result.result !== 'ok') {
            return res.status(404).json({ error: 'Photo not found in Cloudinary' });
        }
        
        // Remove from database
        let gallery = await Gallery.findOne();
        if (gallery && gallery[album]) {
            gallery[album] = gallery[album].filter(photo => photo.public_id !== publicId);
            await gallery.save();
        }
        
        res.json({ success: true, message: 'Photo deleted successfully' });
        
    } catch (error) {
        console.error('Delete error:', error);
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/gallery/:album/bulk-delete', async (req, res) => {
    try {
        const { album } = req.params;
        const { indices } = req.body;
        let gallery = await Gallery.findOne();
        if (!gallery || !gallery[album]) {
            return res.status(404).json({ error: 'Album not found' });
        }
        const deletedPhotos = [];
        const sortedIndices = [...indices].sort((a, b) => b - a);
        for (const index of sortedIndices) {
            const deleted = gallery[album].splice(index, 1)[0];
            deletedPhotos.push(deleted);
            const filePath = path.join(__dirname, '..', deleted.url);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        }
        await gallery.save();
        res.json({ success: true, message: `Deleted ${deletedPhotos.length} photos`, deletedCount: deletedPhotos.length });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

//////test route

app.get('/api/test-cloudinary', (req, res) => {
    res.json({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME ? '✅ Set' : '❌ Missing',
        api_key: process.env.CLOUDINARY_API_KEY ? '✅ Set' : '❌ Missing',
        api_secret: process.env.CLOUDINARY_API_SECRET ? '✅ Set' : '❌ Missing'
    });
});





// ========== DEVOTIONAL ROUTES ==========
app.get('/api/devotional', async (req, res) => {
    try {
        let devotional = await Devotional.findOne().sort({ updatedAt: -1 });
        if (!devotional) {
            devotional = new Devotional({ imageUrl: 'https://via.placeholder.com/400x500/4CAF50/white?text=Daily+Devotional', title: 'Daily Devotional' });
            await devotional.save();
        }
        res.json(devotional);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/devotional', async (req, res) => {
    try {
        const { imageUrl, title, date } = req.body;
        let devotional = await Devotional.findOne();
        if (devotional) {
            devotional.imageUrl = imageUrl || devotional.imageUrl;
            devotional.title = title || devotional.title;
            devotional.date = date || new Date().toLocaleDateString();
            devotional.updatedAt = Date.now();
            await devotional.save();
        } else {
            devotional = new Devotional({ imageUrl, title, date });
            await devotional.save();
        }
        res.json(devotional);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ========== YOUTUBE ROUTES ==========
app.get('/api/youtube', async (req, res) => {
    try {
        let youtube = await YouTube.findOne();
        if (!youtube) {
            youtube = new YouTube({});
            await youtube.save();
        }
        res.json(youtube);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/youtube', async (req, res) => {
    try {
        const { videoId, title } = req.body;
        let youtube = await YouTube.findOne();
        if (youtube) {
            youtube.videoId = videoId || '';
            youtube.title = title || 'Featured Message';
            await youtube.save();
        } else {
            youtube = new YouTube({ videoId, title });
            await youtube.save();
        }
        res.json(youtube);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ========== ANNOUNCEMENTS ROUTES ==========
app.get('/api/announcements', async (req, res) => {
    try {
        const items = await Announcement.find().sort({ createdAt: -1 });
        res.json(items);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/announcements', async (req, res) => {
    try {
        const { title, content } = req.body;
        const item = new Announcement({ title, content });
        await item.save();
        res.status(201).json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/announcements/:id', async (req, res) => {
    try {
        const { title, content } = req.body;
        const item = await Announcement.findByIdAndUpdate(req.params.id, { title, content }, { new: true });
        res.json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/api/announcements/:id', async (req, res) => {
    try {
        await Announcement.findByIdAndDelete(req.params.id);
        res.json({ message: 'Deleted' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ========== EVENTS ROUTES ==========
app.get('/api/events', async (req, res) => {
    try {
        const items = await Event.find().sort({ createdAt: -1 });
        res.json(items);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/events', async (req, res) => {
    try {
        const { title, poster, date, time, description } = req.body;
        const item = new Event({ title, poster, date, time, description });
        await item.save();
        res.status(201).json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/events/:id', async (req, res) => {
    try {
        const { title, poster, date, time, description } = req.body;
        const item = await Event.findByIdAndUpdate(req.params.id, { title, poster, date, time, description }, { new: true });
        res.json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/api/events/:id', async (req, res) => {
    try {
        await Event.findByIdAndDelete(req.params.id);
        res.json({ message: 'Deleted' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ========== BLOGS ROUTES ==========
app.get('/api/blogs', async (req, res) => {
    try {
        const items = await Blog.find().sort({ createdAt: -1 });
        res.json(items);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/blogs/:id', async (req, res) => {
    try {
        const item = await Blog.findById(req.params.id);
        if (!item) return res.status(404).json({ error: 'Not found' });
        res.json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/blogs', async (req, res) => {
    try {
        const { title, author, date, excerpt, readTime, content, image } = req.body;
        if (!title || !author || !date || !excerpt) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        const item = new Blog({ title, author, date, excerpt, readTime, content, image });
        await item.save();
        res.status(201).json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/blogs/:id', async (req, res) => {
    try {
        const { title, author, date, excerpt, readTime, content, image } = req.body;
        const item = await Blog.findByIdAndUpdate(req.params.id, { title, author, date, excerpt, readTime, content, image }, { new: true });
        if (!item) return res.status(404).json({ error: 'Not found' });
        res.json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/api/blogs/:id', async (req, res) => {
    try {
        await Blog.findByIdAndDelete(req.params.id);
        res.json({ message: 'Deleted' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ========== ORGANIZATIONS ROUTES ==========
app.get('/api/organizations', async (req, res) => {
    try {
        const items = await Organization.find();
        res.json(items);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/organizations/:id', async (req, res) => {
    try {
        const item = await Organization.findById(req.params.id);
        if (!item) return res.status(404).json({ error: 'Not found' });
        res.json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/organizations', async (req, res) => {
    try {
        const { name, meeting, description, leader, location, email, icon, logoLarge } = req.body;
        if (!name || !meeting || !description || !leader || !location || !email) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        const item = new Organization({ name, meeting, description, leader, location, email, icon, logoLarge });
        await item.save();
        res.status(201).json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/organizations/:id', async (req, res) => {
    try {
        const { name, meeting, description, leader, location, email, icon, logoLarge } = req.body;
        const item = await Organization.findByIdAndUpdate(req.params.id, { name, meeting, description, leader, location, email, icon, logoLarge }, { new: true });
        if (!item) return res.status(404).json({ error: 'Not found' });
        res.json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/api/organizations/:id', async (req, res) => {
    try {
        await Organization.findByIdAndDelete(req.params.id);
        res.json({ message: 'Deleted' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ========== LEADERS ROUTES ==========
app.get('/api/leaders', async (req, res) => {
    try {
        const items = await Leader.find();
        res.json(items);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.get('/api/leaders/:id', async (req, res) => {
    try {
        const item = await Leader.findById(req.params.id);
        if (!item) return res.status(404).json({ error: 'Not found' });
        res.json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/leaders', async (req, res) => {
    try {
        const { name, title, bio, photo, phone } = req.body;
        if (!name || !title || !bio) {
            return res.status(400).json({ error: 'Missing required fields' });
        }
        const item = new Leader({ name, title, bio, photo, phone });
        await item.save();
        res.status(201).json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/leaders/:id', async (req, res) => {
    try {
        const { name, title, bio, photo, phone } = req.body;
        const item = await Leader.findByIdAndUpdate(req.params.id, { name, title, bio, photo, phone }, { new: true });
        res.json(item);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/api/leaders/:id', async (req, res) => {
    try {
        await Leader.findByIdAndDelete(req.params.id);
        res.json({ message: 'Deleted' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ========== ADVERT ROUTES ==========
app.get('/api/advert', async (req, res) => {
    try {
        let advert = await Advert.findOne();
        if (!advert) {
            advert = new Advert({ businessName: "Advertise Here", description: "Reach our church community" });
            await advert.save();
        }
        res.json(advert);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/advert', async (req, res) => {
    try {
        const { businessName, flyer, description, products, phone, whatsapp, location, website } = req.body;
        let advert = await Advert.findOne();
        if (advert) {
            advert.businessName = businessName || advert.businessName;
            advert.flyer = flyer || advert.flyer;
            advert.description = description || advert.description;
            advert.products = products || advert.products;
            advert.phone = phone || advert.phone;
            advert.whatsapp = whatsapp || advert.whatsapp;
            advert.location = location || advert.location;
            advert.website = website || advert.website;
            await advert.save();
        } else {
            advert = new Advert({ businessName, flyer, description, products, phone, whatsapp, location, website });
            await advert.save();
        }
        res.json(advert);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ========== CONTACT ROUTES ==========
app.get('/api/contacts', async (req, res) => {
    try {
        const contacts = await Contact.find().sort({ createdAt: -1 });
        res.json(contacts);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.post('/api/contacts', async (req, res) => {
    try {
        const { name, location, phone, email } = req.body;
        if (!name || !phone) {
            return res.status(400).json({ error: 'Name and phone are required' });
        }
        const contact = new Contact({ name, location, phone, email });
        await contact.save();
        res.status(201).json({ message: 'Contact saved successfully!', contact });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/api/contacts/:id', async (req, res) => {
    try {
        await Contact.findByIdAndDelete(req.params.id);
        res.json({ message: 'Contact deleted successfully' });
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ========== WEEKLY OUTLOOK ROUTES ==========
app.get('/api/weekly-outlook', async (req, res) => {
    try {
        let weekly = await WeeklyOutlook.findOne().sort({ updatedAt: -1 });
        if (!weekly) {
            weekly = new WeeklyOutlook({ pdfUrl: '', title: 'Weekly Outlook', description: 'No weekly outlook available yet.' });
            await weekly.save();
        }
        res.json(weekly);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/weekly-outlook', async (req, res) => {
    try {
        const { pdfUrl, title, date, description } = req.body;
        let weekly = await WeeklyOutlook.findOne();
        if (weekly) {
            weekly.pdfUrl = pdfUrl || weekly.pdfUrl;
            weekly.title = title || weekly.title;
            weekly.date = date || new Date().toLocaleDateString();
            weekly.description = description || weekly.description;
            weekly.updatedAt = Date.now();
            await weekly.save();
        } else {
            weekly = new WeeklyOutlook({ pdfUrl, title, date, description });
            await weekly.save();
        }
        res.json(weekly);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ========== ABOUT US ROUTES ==========
app.get('/api/about-us', async (req, res) => {
    try {
        let aboutUs = await AboutUs.findOne();
        if (!aboutUs) {
            aboutUs = new AboutUs({ title: 'About Us', content: '<p>Welcome to Gethsemane Methodist Church. We are a community of faith dedicated to worship, service, and fellowship.</p>' });
            await aboutUs.save();
        }
        res.json(aboutUs);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

app.put('/api/about-us', async (req, res) => {
    try {
        const { title, content, image1, image2, image3, image1Position, image2Position, image3Position } = req.body;
        let aboutUs = await AboutUs.findOne();
        if (aboutUs) {
            aboutUs.title = title || aboutUs.title;
            aboutUs.content = content || aboutUs.content;
            aboutUs.image1 = image1 || aboutUs.image1;
            aboutUs.image2 = image2 || aboutUs.image2;
            aboutUs.image3 = image3 || aboutUs.image3;
            aboutUs.image1Position = image1Position || aboutUs.image1Position;
            aboutUs.image2Position = image2Position || aboutUs.image2Position;
            aboutUs.image3Position = image3Position || aboutUs.image3Position;
            aboutUs.updatedAt = Date.now();
            await aboutUs.save();
        } else {
            aboutUs = new AboutUs({ title, content, image1, image2, image3, image1Position, image2Position, image3Position });
            await aboutUs.save();
        }
        res.json(aboutUs);
    } catch (error) { res.status(500).json({ error: error.message }); }
});

// ========== SMS FUNCTION (mNotify) ==========
const MNOTIFY_API_KEY = "mciJnxdaMRY4Ea9eIbpsHC5Zm";
const SENDER_ID = "Gethsemane";

async function sendSMS(phone, message) {
  try {
    // Remove any non-digit characters from phone
    let cleanPhone = phone.toString().replace(/\D/g, '');
    
    // REJECT INVALID PHONE NUMBERS
    if (!cleanPhone || cleanPhone === '' || cleanPhone === '0' || cleanPhone.length < 9) {
     
      return { success: false, error: 'Invalid phone number' };
    }
    
    // Ensure Ghana format (starts with 233)
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '233' + cleanPhone.substring(1);
    }
    if (!cleanPhone.startsWith('233')) {
      cleanPhone = '233' + cleanPhone;
    }
    
    // Final validation - must be 12 digits (233 + 9 digits)
    if (cleanPhone.length !== 12) {
    
      return { success: false, error: 'Invalid phone number format' };
    }
    
    const encodedMsg = encodeURIComponent(message);
    const url = `https://apps.mnotify.net/smsapi?key=${MNOTIFY_API_KEY}&to=${cleanPhone}&msg=${encodedMsg}&sender_id=${SENDER_ID}`;
    
    const response = await fetch(url);
    const result = await response.text();
    
    
    return { success: true, result };
  } catch (error) {
    console.error('SMS Error:', error);
    return { success: false, error: error.message };
  }
}


// ========== AUTHENTICATION MIDDLEWARE ==========
async function authenticateTitheUser(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' });
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = Buffer.from(token, 'base64').toString();
    const [username, password] = decoded.split(':');
    const user = await TitheUser.findOne({ username });
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

function checkRole(roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Not authenticated' });
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }
    next();
  };
}

// ========== TITHE API ENDPOINTS ==========

// Authentication
app.post('/api/tithe/auth/login', async (req, res) => {
  const { username, password } = req.body;
  
  // Handle special admin login
  if (username === 'Gethadmin' && password === 'geth2026') {
    // Try to find existing admin by old username first
    let admin = await TitheUser.findOne({ username: 'Gethadmin' });
    
    // If not found, check if there's an old 'admin' user to rename
    if (!admin) {
      const oldAdmin = await TitheUser.findOne({ username: 'admin' });
      if (oldAdmin) {
        // Rename the old admin user
        oldAdmin.username = 'Gethadmin';
        oldAdmin.password = 'geth2026';
        await oldAdmin.save();
        admin = oldAdmin;
      } else {
        // Create new admin user
        admin = new TitheUser({ 
          username: 'Gethadmin', 
          password: 'geth2026', 
          role: 'admin', 
          isTemporaryPassword: false 
        });
        await admin.save();
      }
    }
    
    const token = Buffer.from(`${username}:${password}`).toString('base64');
    return res.json({ success: true, token, role: 'admin', username: 'Gethadmin' });
  }
  
  // Normal user login
  const user = await TitheUser.findOne({ username });
  if (!user || user.password !== password) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const token = Buffer.from(`${username}:${password}`).toString('base64');
  res.json({ success: true, token, role: user.role, username: user.username, bibleClass: user.bibleClass });
});

// Change credentials (username and/or password)
app.post('/api/tithe/auth/change-credentials', authenticateTitheUser, async (req, res) => {
    const { currentUsername, newUsername, currentPassword, newPassword } = req.body;
    
    try {
        const user = await TitheUser.findOne({ username: currentUsername });
        
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        
        // Verify current password
        if (user.password !== currentPassword) {
            return res.status(401).json({ error: 'Current password is incorrect' });
        }
        
        // Check if new username already exists (if changing username)
        if (newUsername !== currentUsername) {
            const existingUser = await TitheUser.findOne({ username: newUsername });
            if (existingUser) {
                return res.status(400).json({ error: 'Username already taken' });
            }
            user.username = newUsername;
        }
        
        // Update password if provided
        if (newPassword && newPassword.trim() !== '') {
            user.password = newPassword;
            user.isTemporaryPassword = false;
        }
        
        await user.save();
        
        res.json({ success: true, message: 'Credentials updated successfully' });
        
    } catch (error) {
        console.error('Error updating credentials:', error);
        res.status(500).json({ error: 'Failed to update credentials' });
    }
});
app.post('/api/tithe/auth/change-password', authenticateTitheUser, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  
  if (req.user.password !== currentPassword) {
    return res.status(401).json({ error: 'Current password is incorrect' });
  }
  
  req.user.password = newPassword;
  req.user.isTemporaryPassword = false;
  await req.user.save();
  
  res.json({ success: true, message: 'Password changed successfully' });
});

app.post(
    '/api/tithe/auth/register',
    authenticateTitheUser,
    checkRole(['admin']),
    async (req, res) => {

        try {

            const {
                username,
                email,
                password,
                role,
                bibleClass,
                securityQuestion,
                securityAnswer
            } = req.body;

            // =========================
            // CHECK EXISTING USERNAME
            // =========================
            const existingUser = await TitheUser.findOne({
                username: username.trim()
            });

            if (existingUser) {
                return res.status(400).json({
                    error: 'Username already exists'
                });
            }

            // =========================
            // CHECK CLASS LEADER DUPLICATE
            // =========================
            if (role === 'class_leader') {

                if (!bibleClass || bibleClass.trim() === '') {
                    return res.status(400).json({
                        error: 'Bible Class is required for Class Leaders'
                    });
                }

                // IMPORTANT:
                // Check if another class leader already exists
                const existingLeader = await TitheUser.findOne({
                    role: 'class_leader',
                    bibleClass: {
                        $regex: new RegExp(`^${bibleClass.trim()}$`, 'i')
                    }
                });

                if (existingLeader) {

                    return res.status(400).json({
                        error: `Class "${bibleClass}" already has a Class Leader`
                    });
                }
            }

            // =========================
            // CREATE USER
            // =========================
            const user = new TitheUser({
                username: username.trim(),
                email,
                password,
                role,
                bibleClass,
                securityQuestion,
                securityAnswer,
                isTemporaryPassword: true
            });

            await user.save();

            res.json({
                success: true,
                message: 'User created successfully'
            });

        } catch (error) {

            console.error('Register Error:', error);

            res.status(500).json({
                error: 'Server error while creating user'
            });
        }
    }
);

app.get('/api/tithe/auth/users', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
    try {
        const users = await TitheUser.find({}, '-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.get('/api/tithe/auth/users/:id', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
    try {
        const user = await TitheUser.findById(req.params.id, '-password');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.put('/api/tithe/auth/users/:id', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
    try {
        const { role, bibleClass } = req.body;
        const user = await TitheUser.findById(req.params.id);
        if (!user) return res.status(404).json({ error: 'User not found' });
        if (role) user.role = role;
        if (bibleClass !== undefined) user.bibleClass = bibleClass;
        await user.save();
        res.json({ success: true, user: { _id: user._id, username: user.username, role: user.role, bibleClass: user.bibleClass } });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.delete('/api/tithe/auth/users/:id', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
    try {
        const user = await TitheUser.findById(req.params.id);
        if (!user) return res.status(404).json({ error: 'User not found' });
        if (user.role === 'admin') {
            const adminCount = await TitheUser.countDocuments({ role: 'admin' });
            if (adminCount <= 1) {
                return res.status(400).json({ error: 'Cannot delete the last admin user' });
            }
        }
        await TitheUser.findByIdAndDelete(req.params.id);
        res.json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Bible Classes
app.get('/api/tithe/classes', async (req, res) => {
  const classes = await BibleClass.find().sort({ name: 1 });
  res.json(classes);
});

app.post('/api/tithe/classes', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
  const { name, classLeader, leaderContact } = req.body;
  const bibleClass = new BibleClass({ name, classLeader, leaderContact });
  await bibleClass.save();
  res.json(bibleClass);
});

// Members - PAGINATED WITH MULTI-FIELD SEARCH
app.get('/api/tithe/members', authenticateTitheUser, async (req, res) => {
    const { page = 1, limit = 50, search = '', class: className } = req.query;
    let query = { isActive: true };
    
    // Class filter
    if (className) {
        query.bibleClass = className;
    } else if (req.user.role === 'class_leader' && req.user.bibleClass) {
        query.bibleClass = req.user.bibleClass;
    }
    
    // Multi-field search - searches across name, contact, bibleClass, and profession
    if (search && search.trim() !== '') {
        const searchRegex = { $regex: search, $options: 'i' };
        query.$or = [
            { name: searchRegex },
            { contact: searchRegex },
            { bibleClass: searchRegex },
            { profession: searchRegex }
        ];
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const members = await Member.find(query).sort({ name: 1 }).limit(parseInt(limit)).skip(skip);
    const total = await Member.countDocuments(query);
    
    res.json({ members, total, page: parseInt(page), limit: parseInt(limit) });
});

app.get('/api/tithe/members/class/:className', authenticateTitheUser, async (req, res) => {
    const { page = 1, limit = 50, search = '' } = req.query;
    let query = { bibleClass: req.params.className, isActive: true };
    
    if (req.user.role === 'class_leader') {
        if (req.user.bibleClass !== req.params.className) {
            return res.status(403).json({ error: 'Access denied' });
        }
    }
    
    if (search) {
        query.name = { $regex: search, $options: 'i' };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const members = await Member.find(query).sort({ name: 1 }).limit(parseInt(limit)).skip(skip);
    const total = await Member.countDocuments(query);
    
    res.json({ members, total, page: parseInt(page), limit: parseInt(limit) });
});

app.post('/api/tithe/members', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
  const { name, bibleClass, sex, ageGroup, classLeader, contact, profession } = req.body;
  const member = new Member({ name, bibleClass, sex, ageGroup, classLeader, contact, profession });
  await member.save();
  res.json(member);
});

app.put('/api/tithe/members/:id', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
    const member = await Member.findById(req.params.id);
    if (!member) {
        return res.status(404).json({ error: 'Member not found' });
    }
    
    // Capture old values before update
    const oldValues = {
        name: member.name,
        bibleClass: member.bibleClass,
        sex: member.sex,
        ageGroup: member.ageGroup,
        contact: member.contact,
        profession: member.profession
    };
    
    // Update member
    const updatedMember = await Member.findByIdAndUpdate(req.params.id, req.body, { new: true });
    
    // Capture what actually changed (excluding internal fields)
    const changes = {};
    for (const [key, oldValue] of Object.entries(oldValues)) {
        const newValue = updatedMember[key];
        if (oldValue !== newValue && newValue !== undefined) {
            changes[key] = newValue;
        }
    }
    
    // Store changes in the response for audit log
    res.json({ 
        ...updatedMember.toObject(), 
        _auditChanges: changes,
        _oldValues: oldValues 
    });
});

app.delete('/api/tithe/members/:id', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
  const member = await Member.findById(req.params.id);
  if (!member) {
    return res.status(404).json({ error: 'Member not found' });
  }
  
  // Capture member details for audit BEFORE moving
  const memberDetails = {
    name: member.name,
    bibleClass: member.bibleClass,
    sex: member.sex,
    ageGroup: member.ageGroup,
    contact: member.contact,
    profession: member.profession
  };
  
  // Move to old members
  const oldMember = new OldMember({
    name: member.name,
    bibleClass: member.bibleClass,
    sex: member.sex,
    ageGroup: member.ageGroup,
    classLeader: member.classLeader,
    contact: member.contact,
    profession: member.profession,
    originalId: member._id
  });
  await oldMember.save();
  
  // Mark as inactive
  member.isActive = false;
  member.transferredToOld = true;
  await member.save();
  
  // Return member details for audit logging
  res.json({ 
    success: true, 
    message: 'Member transferred to old members',
    _deletedMember: memberDetails
  });
});

// Tithe Payments - PAGINATED WITH MEMBER SEARCH
app.get('/api/tithe/payments', authenticateTitheUser, async (req, res) => {
    const { startDate, endDate, class: className, memberName, page = 1, limit = 100 } = req.query;
    let query = {};
    
    // Date range filter
    if (startDate || endDate) {
        query.paymentDate = {};
        if (startDate) query.paymentDate.$gte = new Date(startDate);
        if (endDate) query.paymentDate.$lte = new Date(endDate);
    }
    
    // Class filter
    if (className && className !== 'all') {
        query.memberClass = className;
    } else if (req.user.role === 'class_leader' && req.user.bibleClass) {
        query.memberClass = req.user.bibleClass;
    }
    
    // Member name search filter
    if (memberName) {
        query.memberName = { $regex: memberName, $options: 'i' };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const payments = await TithePayment.find(query).sort({ paymentDate: -1 }).limit(parseInt(limit)).skip(skip);
    const total = await TithePayment.countDocuments(query);
    
    res.json({ payments, total, page: parseInt(page), limit: parseInt(limit) });
});

app.post('/api/tithe/payments/upload', authenticateTitheUser, async (req, res) => {
  const { payments, paymentDate } = req.body;
  
  if (!payments || payments.length === 0) {
    return res.status(400).json({ error: 'No payments to upload' });
  }
  
  let uploadCount = 0;
  let duplicateCount = 0;
  let smsSentCount = 0;
  const duplicates = [];
  const uploadedPayments = [];
  
  for (const payment of payments) {
    const existing = await TithePayment.findOne({
      memberName: payment.memberName,
      memberClass: payment.memberClass,
      paymentAmount: payment.amount,
      paymentDate: new Date(paymentDate)
    });
    
    if (existing) {
      duplicateCount++;
      duplicates.push(payment.memberName);
      continue;
    }
    
    const receiptYear = new Date(paymentDate).getFullYear();
    const lastReceipt = await ReceiptLog.findOne({ receiptYear }).sort({ receiptNo: -1 });
    const receiptNo = lastReceipt ? lastReceipt.receiptNo + 1 : 1;
    const fullReceiptNo = `gethmeth/${receiptYear}/${String(receiptNo).padStart(4, '0')}`;
    
    const tithe = new TithePayment({
      memberName: payment.memberName,
      memberClass: payment.memberClass,
      paymentAmount: payment.amount,
      paymentDate: new Date(paymentDate),
      paymentMode: payment.mode,
      source: 'admin',
      receiptNo: fullReceiptNo
    });
    await tithe.save();
    uploadedPayments.push(tithe);
    uploadCount++;
    
    const receiptLog = new ReceiptLog({
      receiptNo,
      receiptYear,
      paidBy: req.user.username,
      bibleClass: payment.memberClass,
      paymentDate: new Date(paymentDate),
      titheIds: [tithe._id.toString()]
    });
    await receiptLog.save();
    
    // Send SMS - VALIDATE CONTACT FIRST
const member = await Member.findOne({ name: payment.memberName });
const isValidContact = member && member.contact && 
                       member.contact.toString().trim() !== '' && 
                       member.contact !== '0' && 
                       member.contact !== 'null' &&
                       member.contact.length >= 9;

if (isValidContact) {
    const smsMessage = `Dear ${payment.memberName}, Gethsemane Methodist Church acknowledges receipt of your tithe of GHS ${payment.amount} on ${new Date(paymentDate).toLocaleDateString()}. God richly bless you.`;
    const smsResult = await sendSMS(member.contact, smsMessage);
    
    const smsLog = new SMSLog({
        memberName: payment.memberName,
        memberClass: payment.memberClass,
        paymentAmount: payment.amount,
        paymentDate: new Date(paymentDate),
        smsStatus: smsResult.success ? 'sent' : 'failed',
        errorMessage: smsResult.success ? null : (smsResult.error || 'Unknown error'),
        source: 'admin',
        memberContact: member.contact || null
    });
    await smsLog.save();
    
    if (smsResult.success) {
        smsSentCount++;
        
    } else {
        console.log(`❌ SMS failed to ${member.contact}: ${smsResult.error}`);
    }
} else {
    // Invalid contact - Log as failed with clear reason
    const reason = !member ? 'Member not found' : 
                   (!member.contact || member.contact === '0') ? 'No valid phone number (0 or empty)' :
                   'Invalid phone number format';
    
    const smsLog = new SMSLog({
        memberName: payment.memberName,
        memberClass: payment.memberClass,
        paymentAmount: payment.amount,
        paymentDate: new Date(paymentDate),
        smsStatus: 'failed',
        errorMessage: reason,
        source: 'admin',
        memberContact: member?.contact || 'Not provided'
    });
    await smsLog.save();
    
}
  }
  
  res.json({
    success: true,
    uploadCount,
    duplicateCount,
    smsSentCount,
    smsFailedCount: (uploadCount - smsSentCount),
    duplicates,
    uploadedPayments
  });
});

app.put('/api/tithe/payments/:id', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
    const { paymentAmount } = req.body;
    
    // Get the existing payment to capture old amount and member name
    const existingPayment = await TithePayment.findById(req.params.id);
    if (!existingPayment) {
        return res.status(404).json({ error: 'Payment not found' });
    }
    
    const oldAmount = existingPayment.paymentAmount;
    const memberName = existingPayment.memberName;
    const memberClass = existingPayment.memberClass;
    
    // Update payment
    const payment = await TithePayment.findByIdAndUpdate(req.params.id, { paymentAmount }, { new: true });
    
    // Send SMS notification about correction
    if (payment) {
        const member = await Member.findOne({ name: payment.memberName });
        if (member && member.contact) {
            const smsMessage = `Dear ${payment.memberName}, your tithe amount has been corrected from GHS ${oldAmount} to GHS ${payment.paymentAmount}. Thank you for your faithfulness.`;
            await sendSMS(member.contact, smsMessage);
        }
    }
    
    // Return enhanced response with audit info
    res.json({ 
        ...payment.toObject(),
        _auditInfo: {
            memberName: memberName,
            memberClass: memberClass,
            oldAmount: oldAmount,
            newAmount: paymentAmount
        }
    });
});

app.delete('/api/tithe/payments/:id', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
    // Get the payment details BEFORE deleting
    const payment = await TithePayment.findById(req.params.id);
    
    if (!payment) {
        return res.status(404).json({ error: 'Payment not found' });
    }
    
    // Capture payment details for audit
    const paymentDetails = {
        memberName: payment.memberName,
        memberClass: payment.memberClass,
        amount: payment.paymentAmount,
        paymentDate: payment.paymentDate,
        paymentMode: payment.paymentMode,
        receiptNo: payment.receiptNo
    };
    
    // Delete the payment
    await TithePayment.findByIdAndDelete(req.params.id);
    
    // Return payment details for audit logging
    res.json({ 
        success: true, 
        message: 'Payment deleted successfully',
        _deletedPayment: paymentDetails
    });
});

// SMS Failed Management
// ========== SMS FAILED MANAGEMENT (With Class Filter) ==========
app.get('/api/tithe/sms/failed', authenticateTitheUser, async (req, res) => {
  try {
    let query = { smsStatus: 'failed' };
    
    // If user is class leader, filter by their class
    if (req.user.role === 'class_leader' && req.user.bibleClass) {
      query.memberClass = req.user.bibleClass;
    }
    
    const failedSms = await SMSLog.find(query).sort({ timestamp: -1 });
    res.json(failedSms);
  } catch (error) {
    console.error('Error loading failed SMS:', error);
    res.status(500).json({ error: error.message });
  }
});

// ========== RESEND SMS (Admin only) ==========
app.post('/api/tithe/sms/resend/:id', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
    const smsLog = await SMSLog.findById(req.params.id);
    if (!smsLog) {
        return res.status(404).json({ error: 'SMS log not found' });
    }
    
    // First, try to get the member with updated contact
    let member = await Member.findOne({ name: smsLog.memberName });
    
    // If member not found by name, try case-insensitive
    if (!member) {
        member = await Member.findOne({ name: { $regex: new RegExp(`^${smsLog.memberName}$`, 'i') } });
    }
    
    if (!member) {
        return res.status(400).json({ error: 'Member not found in database' });
    }
    
    if (!member.contact || member.contact.trim() === '' || member.contact === '0') {
        return res.status(400).json({ error: 'Member has no valid phone number. Please update contact first.' });
    }
    
    // Send SMS with ORIGINAL payment date (not today's date)
    const smsMessage = `Dear ${smsLog.memberName}, Gethsemane Methodist Church acknowledges receipt of your tithe of GHS ${smsLog.paymentAmount} on ${new Date(smsLog.paymentDate).toLocaleDateString()}. God richly bless you.`;
    const smsResult = await sendSMS(member.contact, smsMessage);
    
    // Update the SMS log
    smsLog.smsStatus = smsResult.success ? 'sent' : 'failed';
    smsLog.errorMessage = smsResult.success ? null : (smsResult.error || 'Failed on retry');
    smsLog.resentCount += 1;
    await smsLog.save();
    
    res.json({ 
        success: smsResult.success, 
        message: smsResult.success ? 'SMS resent successfully' : 'Failed to resend',
        memberName: smsLog.memberName,
        paymentDate: new Date(smsLog.paymentDate).toLocaleDateString(),
        error: smsResult.error
    });
});

// Reports
app.get('/api/tithe/reports/summary', authenticateTitheUser, async (req, res) => {
  const { period, class: className, year, quarter } = req.query;
  
  let startDate, endDate;
  const currentYear = year ? parseInt(year) : new Date().getFullYear();
  
  if (period === 'day' && req.query.date) {
    startDate = new Date(req.query.date);
    startDate.setHours(0, 0, 0, 0);
    endDate = new Date(req.query.date);
    endDate.setHours(23, 59, 59, 999);
  } else if (period === 'week' && req.query.week) {
    const weekStart = new Date(currentYear, 0, (req.query.week - 1) * 7 + 1);
    startDate = weekStart;
    endDate = new Date(weekStart);
    endDate.setDate(weekStart.getDate() + 6);
  } else if (period === 'month' && req.query.month) {
    startDate = new Date(currentYear, parseInt(req.query.month) - 1, 1);
    endDate = new Date(currentYear, parseInt(req.query.month), 0);
  } else if (period === 'quarter' && quarter) {
    const quarterStart = { 1: 0, 2: 3, 3: 6, 4: 9 }[quarter];
    startDate = new Date(currentYear, quarterStart, 1);
    endDate = new Date(currentYear, quarterStart + 3, 0);
  } else {
    startDate = new Date(currentYear, 0, 1);
    endDate = new Date(currentYear, 11, 31);
  }
  
  let query = {
    paymentDate: { $gte: startDate, $lte: endDate }
  };
  
  if (className && className !== 'all') {
    query.memberClass = className;
  } else if (req.user.role === 'class_leader' && req.user.bibleClass) {
    query.memberClass = req.user.bibleClass;
  }
  
  const payments = await TithePayment.find(query);
  
  const totalAmount = payments.reduce((sum, p) => sum + p.paymentAmount, 0);
  const uniqueMembers = [...new Set(payments.map(p => p.memberName))];
  
  const monthlyData = {};
  payments.forEach(p => {
    const month = new Date(p.paymentDate).getMonth() + 1;
    if (!monthlyData[month]) monthlyData[month] = { amount: 0, count: 0 };
    monthlyData[month].amount += p.paymentAmount;
    monthlyData[month].count += 1;
  });
  
  const classData = {};
  payments.forEach(p => {
    if (!classData[p.memberClass]) classData[p.memberClass] = { amount: 0, members: new Set() };
    classData[p.memberClass].amount += p.paymentAmount;
    classData[p.memberClass].members.add(p.memberName);
  });
  
  res.json({
    period: { startDate, endDate },
    summary: {
      totalAmount,
      totalPayments: payments.length,
      uniqueMembers: uniqueMembers.length
    },
    monthlyData,
    classData: Object.keys(classData).map(className => ({
      className,
      amount: classData[className].amount,
      memberCount: classData[className].members.size
    })),
    rawData: payments
  });
});

app.get('/api/tithe/reports/export-excel', authenticateTitheUser, async (req, res) => {
    const { startDate, endDate, class: className } = req.query;
    let query = {};
    
    if (startDate) query.paymentDate = { $gte: new Date(startDate) };
    if (endDate) query.paymentDate = { ...query.paymentDate, $lte: new Date(endDate) };
    if (className && className !== 'all') query.memberClass = className;
    
    const payments = await TithePayment.find(query).sort({ paymentDate: -1 });
    
    // Create CSV
    let csv = 'Date,Member Name,Class,Amount,Mode,Receipt No\n';
    payments.forEach(p => {
        csv += `"${new Date(p.paymentDate).toLocaleDateString()}","${p.memberName}","${p.memberClass}",${p.paymentAmount},"${p.paymentMode}","${p.receiptNo || ''}"\n`;
    });
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="tithe-report-${Date.now()}.csv"`);
    res.send(csv);
});

// ========== ATTENDANCE API ENDPOINTS ==========

// Get members for a class (for marking attendance)
app.get('/api/attendance/members/:className', authenticateTitheUser, async (req, res) => {
  try {
    const { className } = req.params;
    
    // Check permission
    if (req.user.role === 'class_leader' && req.user.bibleClass !== className) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const members = await Member.find({ bibleClass: className, isActive: true })
      .select('name sex contact')
      .sort({ name: 1 });
    
    res.json(members);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get existing attendance for a date
app.get('/api/attendance/status/:className/:date', authenticateTitheUser, async (req, res) => {
  try {
    const { className, date } = req.params;
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    
    const attendance = await AttendanceRegister.find({
      className,
      date: { $gte: startDate, $lte: endDate }
    });
    
    const statusMap = {};
    attendance.forEach(a => {
      statusMap[a.memberName] = a.status;
    });
    
    res.json(statusMap);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Save attendance register
app.post('/api/attendance/save', authenticateTitheUser, async (req, res) => {
  try {
    const { className, date, attendance, members } = req.body;
    
    // Check permission
    if (req.user.role === 'class_leader' && req.user.bibleClass !== className) {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);
    
    // Delete existing records for this date
    await AttendanceRegister.deleteMany({
      className,
      date: { $gte: startDate, $lte: endDate }
    });
    
    // Save new records
    const records = [];
    for (const [memberName, status] of Object.entries(attendance)) {
      if (status) {
        records.push({
          className,
          memberName,
          status,
          date: startDate,
          markedBy: req.user.username
        });
      }
    }
    
    if (records.length > 0) {
      await AttendanceRegister.insertMany(records);
    }
    
    // Calculate and save summary
    let malePresent = 0, femalePresent = 0, maleTotal = 0, femaleTotal = 0;
    let present = 0, absent = 0, sick = 0, distance = 0;
    
    for (const member of members) {
      const status = attendance[member.name] || 'absent';
      if (member.sex === 'Male') maleTotal++;
      else if (member.sex === 'Female') femaleTotal++;
      
      if (status === 'present') {
        present++;
        if (member.sex === 'Male') malePresent++;
        else if (member.sex === 'Female') femalePresent++;
      } else if (status === 'absent') absent++;
      else if (status === 'sick') sick++;
      else if (status === 'distance') distance++;
    }
    
    await AttendanceSummary.findOneAndUpdate(
      { className, date: startDate },
      {
        className,
        date: startDate,
        totalMembers: members.length,
        present,
        absent,
        sick,
        distance,
        maleCount: malePresent,
        femaleCount: femalePresent
      },
      { upsert: true }
    );
    
    res.json({ success: true, message: `Saved ${records.length} attendance records` });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ========== LOGOUT ENDPOINT ==========
app.post('/api/tithe/auth/logout', authenticateTitheUser, async (req, res) => {
  await addAuditLog(req, 'LOGOUT', 'Auth', null, req.user.username, {
    sessionEnd: new Date().toISOString()
  });
  res.json({ success: true, message: 'Logged out successfully' });
});





// Get attendance reports
app.get('/api/attendance/reports', authenticateTitheUser, async (req, res) => {
  try {
    const { startDate, endDate, class: className } = req.query;
    
    let query = {};
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    if (className && className !== 'all') {
      query.className = className;
    } else if (req.user.role === 'class_leader' && req.user.bibleClass) {
      query.className = req.user.bibleClass;
    }
    
    const summaries = await AttendanceSummary.find(query).sort({ date: -1 });
    res.json(summaries);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get detailed attendance records
app.get('/api/attendance/details', authenticateTitheUser, async (req, res) => {
  try {
    const { startDate, endDate, class: className } = req.query;
    
    let query = {};
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    if (className && className !== 'all') {
      query.className = className;
    } else if (req.user.role === 'class_leader' && req.user.bibleClass) {
      query.className = req.user.bibleClass;
    }
    
    const records = await AttendanceRegister.find(query)
      .sort({ date: -1, className: 1, memberName: 1 });
    
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check if attendance already exists for a date
app.get('/api/attendance/check/:className/:date', authenticateTitheUser, async (req, res) => {
    try {
        const { className, date } = req.params;
        const startDate = new Date(date);
        startDate.setHours(0, 0, 0, 0);
        const endDate = new Date(date);
        endDate.setHours(23, 59, 59, 999);
        
        const count = await AttendanceRegister.countDocuments({
            className,
            date: { $gte: startDate, $lte: endDate }
        });
        
        res.json({ hasAttendance: count > 0, count });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// ========== AUDIT LOG VIEWING ENDPOINTS ==========

// ========== AUDIT LOG VIEWING ENDPOINTS (Corrected paths) ==========

// Get audit logs with filters (admin only)
app.get('/api/tithe/audit/logs', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
  try {
    const { 
      action, 
      user, 
      entityType, 
      startDate, 
      endDate, 
      page = 1, 
      limit = 50 
    } = req.query;
    
    let query = {};
    if (action) query.action = action;
    if (user) query.user = user;
    if (entityType) query.entityType = entityType;
    
    if (startDate || endDate) {
      query.timestamp = {};
      if (startDate) query.timestamp.$gte = new Date(startDate);
      if (endDate) query.timestamp.$lte = new Date(endDate);
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const logs = await AuditLog.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(skip);
    
    const total = await AuditLog.countDocuments(query);
    
    res.json({ 
      success: true, 
      logs, 
      total, 
      page: parseInt(page), 
      limit: parseInt(limit),
      totalPages: Math.ceil(total / parseInt(limit))
    });
  } catch (error) {
    console.error('Audit logs error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get audit summary statistics (admin only)
app.get('/api/tithe/audit/summary', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    // Action breakdown
    const actionBreakdown = await AuditLog.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      { $group: { _id: '$action', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // User activity
    const userActivity = await AuditLog.aggregate([
      { $match: { timestamp: { $gte: startDate } } },
      { $group: {
          _id: '$user',
          lastAction: { $max: '$timestamp' },
          actionCount: { $sum: 1 }
      }},
      { $sort: { actionCount: -1 } },
      { $limit: 20 }
    ]);
    
    // Today's activity
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayActivity = await AuditLog.countDocuments({
      timestamp: { $gte: today }
    });
    
    const totalLogs = await AuditLog.countDocuments({ timestamp: { $gte: startDate } });
    
    res.json({
      success: true,
      period: `${days} days`,
      totalLogs,
      todayActivity,
      actionBreakdown,
      userActivity
    });
  } catch (error) {
    console.error('Audit summary error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get audit trail for specific entity (admin only)
app.get('/api/tithe/audit/entity/:entityType/:entityId', authenticateTitheUser, checkRole(['admin']), async (req, res) => {
  try {
    const { entityType, entityId } = req.params;
    
    const logs = await AuditLog.find({
      entityType: entityType,
      entityId: entityId
    }).sort({ timestamp: -1 });
    
    res.json({ success: true, logs });
  } catch (error) {
    console.error('Entity audit error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});



// ========== ADMIN LOGIN ==========
app.post('/api/admin/login', (req, res) => {
    const { password } = req.body;
    if (password === 'geth2023') {
        res.json({ success: true });
    } else {
        res.status(401).json({ success: false });
    }
});

// ========== TEST ROUTE ==========
app.get('/', (req, res) => {
    res.json({ 
        message: 'Backend is working!', 
        endpoints: {
            announcements: '/api/announcements',
            events: '/api/events',
            blogs: '/api/blogs',
            organizations: '/api/organizations',
            leaders: '/api/leaders',
            advert: '/api/advert',
            gallery: '/api/gallery',
            youtube: '/api/youtube',
            contacts: '/api/contacts',
            devotional: '/api/devotional',
            weeklyOutlook: '/api/weekly-outlook',
            aboutUs: '/api/about-us'
        }
    });
});

app.get('/api/test', (req, res) => {
    res.json({ message: 'Test route works!' });
});



// ========== START SERVER ==========
const PORT = 5001;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`✅ All APIs available at http://localhost:${PORT}/api/`);
    
});

