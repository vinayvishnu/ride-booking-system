# System Architecture & Design Decisions

This document explains the architectural choices, design patterns, and technical decisions made in building this Real-Time Ride Booking System.

## 🏗️ System Architecture

### High-Level Architecture

```
┌─────────────────┐
│   Clients       │
│ (Web Browsers)  │
└────────┬────────┘
         │
         │ HTTP/WebSocket
         │
┌────────▼────────────────────────────────────┐
│         Application Layer                   │
│  ┌──────────────────────────────────────┐  │
│  │      Express.js Server               │  │
│  │  - REST API Routes                   │  │
│  │  - WebSocket Handler                 │  │
│  │  - Middleware (Auth, CORS, etc.)     │  │
│  └──────────────────────────────────────┘  │
└──────────────┬──────────────────────────────┘
               │
               │
    ┌──────────┴──────────┐
    │                     │
┌───▼─────────┐   ┌──────▼──────┐
│  MongoDB    │   │  Socket.IO  │
│  Database   │   │  Real-time  │
└─────────────┘   └─────────────┘
```

### Layer Architecture

1. **Presentation Layer** (Frontend)
   - Single Page Application (SPA)
   - Vanilla JavaScript for simplicity
   - Socket.IO client for real-time updates

2. **API Layer** (Routes)
   - RESTful endpoints
   - Route grouping by domain (auth, rides)
   - Middleware chain (auth → validation → controller)

3. **Business Logic Layer** (Controllers)
   - Request validation
   - Business rules enforcement
   - Response formatting

4. **Data Access Layer** (Models)
   - Mongoose schemas
   - Data validation
   - Database operations

5. **Real-time Layer** (WebSocket)
   - Socket.IO for bidirectional communication
   - Event-based architecture
   - Room-based message routing

## 🎯 Design Patterns Used

### 1. **MVC (Model-View-Controller) Pattern**

**Why?** Separation of concerns, maintainability, and scalability.

```
Models → Define data structure and validation
Controllers → Handle business logic
Views → Frontend (HTML/CSS/JS)
```

### 2. **Middleware Pattern**

**Why?** Code reusability and request processing pipeline.

```javascript
// Example: Authentication middleware chain
app.use('/api/rides', protect, authorize('rider'), rideController)
```

Benefits:
- Reusable authentication logic
- Clean separation of concerns
- Easy to add new middleware (logging, rate limiting, etc.)

### 3. **Repository Pattern (via Mongoose)**

**Why?** Abstract database operations.

```javascript
// Models act as repositories
const rides = await Ride.find({ rider: userId })
```

### 4. **Factory Pattern (Token Generation)**

**Why?** Centralized token creation logic.

```javascript
// utils/jwt.js
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {...})
}
```

### 5. **Observer Pattern (WebSocket Events)**

**Why?** Real-time updates without polling.

```javascript
// Clients observe events
socket.on('ride-status-update', handleUpdate)
// Server emits events
io.emit('new-ride-request', rideData)
```

## 🔐 Security Architecture

### 1. **Authentication Flow**

```
Client                    Server
  │                         │
  │──── POST /login ────────►
  │                         │
  │      Verify Password    │
  │      Generate JWT       │
  │                         │
  │◄──── Return Token ──────│
  │                         │
  │── Subsequent Requests ──►
  │   (with Bearer token)   │
  │                         │
  │   Verify JWT Middleware │
  │                         │
  │◄──── Response ──────────│
```

### 2. **Role-Based Access Control (RBAC)**

```javascript
// Middleware chain ensures proper access
router.post('/', protect, authorize('rider'), createRide)
router.put('/:id/accept', protect, authorize('driver'), acceptRide)
```

**Benefits:**
- Prevents privilege escalation
- Clear permission boundaries
- Easy to extend with more roles

### 3. **Password Security**

```javascript
// Pre-save hook in User model
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
});
```

- Passwords never stored in plain text
- One-way hashing with bcrypt
- Salt rounds: 10 (good balance of security and performance)

## 📊 Database Design

### Schema Design Decisions

#### 1. **User Schema**

**Key Decisions:**
- Single schema for both Riders and Drivers (using `role` field)
- Embedded `vehicleInfo` for drivers (frequently accessed together)
- Geospatial `currentLocation` with 2dsphere index

**Why embed vehicleInfo?**
- Always accessed together with driver data
- Small, fixed size
- No need for separate queries

```javascript
currentLocation: {
  type: { type: String, enum: ['Point'] },
  coordinates: [Number]  // [longitude, latitude]
}
```

#### 2. **Ride Schema**

**Key Decisions:**
- References to User (not embedded) for riders and drivers
- Embedded location objects (frequently accessed, don't change)
- Separate fare breakdown for transparency
- Status enum for finite state machine

**Why reference Users?**
- Users exist independently of rides
- Need to update user stats (rating, totalRides)
- Avoid data duplication

```javascript
rider: { type: ObjectId, ref: 'User' }
driver: { type: ObjectId, ref: 'User' }
```

### Indexing Strategy

```javascript
// User indexes
userSchema.index({ currentLocation: '2dsphere' })  // Location queries
userSchema.index({ email: 1 }, { unique: true })   // Fast login

// Ride indexes
rideSchema.index({ 'pickupLocation.coordinates': '2dsphere' })
rideSchema.index({ rider: 1, createdAt: -1 })     // User's rides
rideSchema.index({ driver: 1, createdAt: -1 })    // Driver's rides
rideSchema.index({ status: 1 })                    // Filter by status
```

**Why these indexes?**
- 2dsphere: Enables geospatial queries ($near, $geoWithin)
- Compound indexes: Optimizes common query patterns
- Created at desc: Fast sorting for recent rides

## 🌐 Real-Time Architecture

### WebSocket Implementation

#### 1. **Connection Architecture**

```javascript
// Authentication at connection level
io.use(async (socket, next) => {
  const token = socket.handshake.auth.token;
  const decoded = jwt.verify(token, JWT_SECRET);
  socket.userId = decoded.id;
  next();
});
```

**Why authenticate at connection?**
- Secure WebSocket connections
- Persistent user identity
- No need to send token with every event

#### 2. **Room-Based Communication**

```javascript
socket.join(`user-${userId}`)          // Personal notifications
socket.join(`ride-${rideId}`)          // Ride-specific updates
socket.join(`tracking-driver-${driverId}`)  // Location tracking
```

**Benefits:**
- Targeted message delivery
- Reduced bandwidth
- Privacy (only relevant parties receive updates)

#### 3. **Event Design Pattern**

```javascript
// Namespaced events for clarity
'driver-location-update'
'ride-status-{rideId}'
'rider-notification-{userId}'
```

**Why this naming?**
- Clear event purpose
- Easy to debug
- Prevents naming collisions

### Real-Time vs REST API Decision Matrix

| Feature | Method | Reason |
|---------|--------|--------|
| Driver Location | WebSocket | High frequency, low latency required |
| Ride Status | WebSocket | Instant updates critical |
| Create Ride | REST API | One-time action, needs validation |
| Update Profile | REST API | Infrequent, can be synchronous |
| Get Rides History | REST API | Initial data load, not real-time |

## 🚀 Performance Optimizations

### 1. **Database Query Optimization**

```javascript
// Pagination for ride history
const rides = await Ride.find(query)
  .limit(20)
  .sort({ createdAt: -1 })
  .populate('driver', 'name phone rating')  // Only needed fields
```

### 2. **Geospatial Query Optimization**

```javascript
// $near automatically uses 2dsphere index
'pickupLocation.coordinates': {
  $near: {
    $geometry: { type: 'Point', coordinates: [lng, lat] },
    $maxDistance: maxDistance * 1000
  }
}
```

**Performance:**
- O(log n) with index vs O(n) without
- Critical for scalability

### 3. **Connection Pooling**

```javascript
// Mongoose handles connection pooling automatically
mongoose.connect(uri, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
```

## 📈 Scalability Considerations

### Horizontal Scaling

**Current State:**
- Stateless API (can add more servers)
- JWT in client (no server session state)

**Future Improvements:**
```
Load Balancer
     │
     ├── Server 1
     ├── Server 2
     └── Server 3
           │
     MongoDB Replica Set
```

### WebSocket Scaling

**Challenge:** Socket.IO is stateful

**Solution:** Redis Adapter
```javascript
const io = socketIO(server);
io.adapter(redisAdapter({ host: 'localhost', port: 6379 }));
```

This allows multiple server instances to share WebSocket connections.

### Database Scaling

**Current:** Single MongoDB instance

**Future:**
1. **Read Replicas** for read-heavy operations
2. **Sharding** based on geographic regions
3. **Caching** with Redis for hot data

```javascript
// Example: Cache driver locations
await redis.set(`driver:${driverId}:location`, 
  JSON.stringify({ lat, lng }), 
  'EX', 30  // Expire in 30 seconds
)
```

## 🔄 State Management

### Ride Lifecycle (Finite State Machine)

```
searching → accepted → arrived → started → completed
    │                                          ↑
    └─────────────► cancelled ◄───────────────┘
```

**Validation:**
```javascript
const validTransitions = {
  searching: ['accepted', 'cancelled'],
  accepted: ['arrived', 'cancelled'],
  arrived: ['started', 'cancelled'],
  started: ['completed', 'cancelled']
}
```

## 🧪 Testing Strategy (Future)

### Unit Tests
```javascript
// controllers/rideController.test.js
describe('createRide', () => {
  it('should calculate fare correctly', async () => {
    const fare = calculateFare(10, 'car');
    expect(fare.totalFare).toBe(200);
  });
});
```

### Integration Tests
```javascript
// routes/rides.test.js
describe('POST /api/rides', () => {
  it('should create a ride with valid token', async () => {
    const res = await request(app)
      .post('/api/rides')
      .set('Authorization', `Bearer ${token}`)
      .send(rideData);
    expect(res.statusCode).toBe(201);
  });
});
```

### Load Tests
```javascript
// Use artillery or k6 for load testing
k6 run --vus 100 --duration 30s load-test.js
```

## 🎤 Interview Talking Points

### "Walk me through your architecture"

1. **Start high-level**: "It's a 3-tier architecture with presentation, API, and data layers"
2. **Explain WebSocket choice**: "Used Socket.IO for real-time updates because polling would be inefficient"
3. **Database design**: "Chose MongoDB for flexible schema and built-in geospatial queries"
4. **Security**: "Implemented JWT authentication with role-based access control"

### "How would you scale this?"

1. **Horizontal scaling**: "API is stateless, can add servers behind load balancer"
2. **WebSocket scaling**: "Use Redis adapter to sync Socket.IO across instances"
3. **Database**: "Implement read replicas and potentially shard by region"
4. **Caching**: "Add Redis for driver locations and active rides"

### "What would you improve?"

1. **Testing**: "Add comprehensive unit and integration tests"
2. **Monitoring**: "Implement APM (like New Relic) and error tracking (Sentry)"
3. **Rate Limiting**: "Prevent abuse with rate limiting middleware"
4. **Analytics**: "Add ride analytics and driver performance metrics"
5. **Payment Integration**: "Integrate Stripe/Razorpay for actual payments"

## 📚 Key Takeaways

This project demonstrates:

✅ **Full-stack capability** with backend focus
✅ **Real-time systems** understanding
✅ **Database design** expertise
✅ **Security** best practices
✅ **Scalability** awareness
✅ **Clean code** and architecture

Perfect for discussing in backend/full-stack interviews! 🎯
