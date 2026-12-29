require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth');
const hotelRoutes = require('./routes/hotels');
const cultureStayRoutes = require('./routes/culturestay');
const utsavRoutes = require('./routes/utsav');
const craftRoutes = require('./routes/crafts');
const hiddenIndiaRoutes = require('./routes/hiddenindia');
const bookingRoutes = require('./routes/bookings');
const greenPointsRoutes = require('./routes/greenpoints');
const kawachRoutes = require('./routes/kawach');
const atithiRoutes = require('./routes/atithi');
const heritageRoutes = require('./routes/heritage');
const placesRoutes = require('./routes/places');
const ownerRoutes = require('./routes/owner');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok', app: 'Sanskriti-Setu API' }));

app.use('/api/auth', authRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/culture-stays', cultureStayRoutes);
app.use('/api/utsav', utsavRoutes);
app.use('/api/crafts', craftRoutes);
app.use('/api/hidden-india', hiddenIndiaRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/green-points', greenPointsRoutes);
app.use('/api/kawach', kawachRoutes);
app.use('/api/atithi', atithiRoutes);
app.use('/api/heritage', heritageRoutes);
app.use('/api/places', placesRoutes);
app.use('/api/owner', ownerRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Sanskriti-Setu API running on port ${PORT}`));
});
