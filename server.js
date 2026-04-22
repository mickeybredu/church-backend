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

// ========== FILE UPLOAD CONFIGURATION ==========

// Configure storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const album = req.params.album || 'worship';
        const uploadPath = path.join(__dirname, '../Gallery', album);
        
        // Create folder if it doesn't exist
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

// BULK UPLOAD ENDPOINT
app.post('/api/upload/:album', upload.array('photos', 100), async (req, res) => {
    try {
        const album = req.params.album;
        const files = req.files;
        
        if (!files || files.length === 0) {
            return res.status(400).json({ error: 'No files uploaded' });
        }
        
        let gallery = await Gallery.findOne();
        if (!gallery) {
            gallery = new Gallery({});
        }
        
        if (!gallery[album]) {
            gallery[album] = [];
        }
        
        const today = new Date().toLocaleDateString();
        const newPhotos = [];
        
        for (const file of files) {
            const photoUrl = `Gallery/${album}/${file.filename}`;
            const photoTitle = path.basename(file.originalname, path.extname(file.originalname));
            newPhotos.push({
                url: photoUrl,
                title: photoTitle,
                date: today
            });
        }
        
        gallery[album] = [...gallery[album], ...newPhotos];
        await gallery.save();
        
        res.json({ 
            success: true, 
            message: `Successfully uploaded ${files.length} photos`,
            photos: newPhotos
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// DELETE MULTIPLE PHOTOS ENDPOINT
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
        
        res.json({ 
            success: true, 
            message: `Deleted ${deletedPhotos.length} photos`,
            deletedCount: deletedPhotos.length
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ========== DEVOTIONAL ROUTES ==========

app.get('/api/devotional', async (req, res) => {
    try {
        let devotional = await Devotional.findOne().sort({ updatedAt: -1 });
        if (!devotional) {
            devotional = new Devotional({
                imageUrl: 'https://via.placeholder.com/400x500/4CAF50/white?text=Daily+Devotional',
                title: 'Daily Devotional'
            });
            await devotional.save();
        }
        res.json(devotional);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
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
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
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
    } catch (error) { 
        res.status(500).json({ error: error.message }); 
    }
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
    } catch (error) { 
        res.status(500).json({ error: error.message }); 
    }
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
        const item = await Blog.findByIdAndUpdate(
            req.params.id,
            { title, author, date, excerpt, readTime, content, image },
            { new: true }
        );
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
        const item = await Organization.findByIdAndUpdate(
            req.params.id,
            { name, meeting, description, leader, location, email, icon, logoLarge },
            { new: true }
        );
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

// ============================================
// WEEKLY OUTLOOK ROUTES
// ============================================

app.get('/api/weekly-outlook', async (req, res) => {
    try {
        let weekly = await WeeklyOutlook.findOne().sort({ updatedAt: -1 });
        if (!weekly) {
            weekly = new WeeklyOutlook({
                pdfUrl: '',
                title: 'Weekly Outlook',
                description: 'No weekly outlook available yet.'
            });
            await weekly.save();
        }
        res.json(weekly);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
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
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ============================================
// ABOUT US ROUTES
// ============================================

app.get('/api/about-us', async (req, res) => {
    try {
        let aboutUs = await AboutUs.findOne();
        if (!aboutUs) {
            aboutUs = new AboutUs({
                title: 'About Us',
                content: '<p>Welcome to Gethsemane Methodist Church. We are a community of faith dedicated to worship, service, and fellowship.</p>'
            });
            await aboutUs.save();
        }
        res.json(aboutUs);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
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
    } catch (error) {
        res.status(500).json({ error: error.message });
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

// TEST ROUTE FOR DEVOTIONAL
app.get('/api/test', (req, res) => {
    res.json({ message: 'Test route works!' });
});

// ========== START SERVER ==========

const PORT = 5001;

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`✅ All APIs available at http://localhost:${PORT}/api/`);
    console.log(`✅ Devotional API: http://localhost:${PORT}/api/devotional`);
});