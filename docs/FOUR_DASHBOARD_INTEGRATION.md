# Four Dashboard Integration Guide

## 🎯 Complete Real-Time Integration of All Dashboards

This guide explains how the 4 dashboards (Customer, Vendor, Driver, Admin) work together in real-time with WebSocket communication.

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Frontend (Next.js)                      │
├──────────────┬──────────────┬──────────────┬────────────────┤
│   Customer   │    Vendor    │    Driver    │     Admin      │
│   Dashboard  │   Dashboard  │   Dashboard  │   Dashboard    │
└──────┬───────┴──────┬───────┴──────┬───────┴────────┬───────┘
       │              │              │                │
       │      WebSocket (Socket.io) Connection       │
       │              │              │                │
┌──────┴──────────────┴──────────────┴────────────────┴───────┐
│                 Backend (Express + Socket.io)               │
├─────────────────────────────────────────────────────────────┤
│  • WebSocket Server (JWT Auth)                              │
│  • Room-based Targeting (user, role, order-specific)        │
│  • Event Emitters (order, payment, driver)                  │
├─────────────────────────────────────────────────────────────┤
│                     Database (PostgreSQL)                   │
│  • Orders • Users • Products • Payments • Tracking          │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔐 Authentication & Connection

### **Frontend WebSocket Setup**

```typescript
// src/contexts/WebSocketContext.tsx
import { io, Socket } from 'socket.io-client';

const socket = io(process.env.NEXT_PUBLIC_API_URL!, {
  auth: {
    token: localStorage.getItem('token'), // JWT token
  },
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5,
});

// Connection events
socket.on('connect', () => {
  console.log('✅ WebSocket connected');
});

socket.on('disconnect', () => {
  console.log('❌ WebSocket disconnected');
});

socket.on('error', (error) => {
  console.error('WebSocket error:', error);
});
```

### **Backend WebSocket Server**

```typescript
// backend/src/lib/websocket.ts
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

export function initializeWebSocket(httpServer: http.Server) {
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      credentials: true,
    },
  });

  // JWT Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }

    try {
      const decoded = jwt.verify(token, env.JWT_SECRET);
      socket.data.user = decoded;
      next();
    } catch (err) {
      next(new Error('Invalid token'));
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    const user = socket.data.user;
    
    // Join user-specific room
    socket.join(`user:${user.sub}`);
    
    // Join role-specific room
    socket.join(`role:${user.role}`);
    
    console.log(`User ${user.sub} (${user.role}) connected`);
  });

  return io;
}
```

---

## 📡 Event Broadcasting System

### **1. User-Specific Events**

Send events to a specific user (all their connected devices):

```typescript
// Backend
export function emitToUser(userId: string, event: string, data: any) {
  io.to(`user:${userId}`).emit(event, data);
}

// Example: Notify customer about order status
emitToUser(customerId, 'order:status:changed', {
  orderId: '123',
  status: 'CONFIRMED',
});
```

**Frontend (Customer Dashboard)**:
```typescript
useEffect(() => {
  socket.on('order:status:changed', (data) => {
    console.log('Order status updated:', data);
    // Update UI
    setOrders((prev) =>
      prev.map((order) =>
        order.id === data.orderId
          ? { ...order, status: data.status }
          : order
      )
    );
  });

  return () => {
    socket.off('order:status:changed');
  };
}, [socket]);
```

### **2. Role-Based Events**

Send events to all users of a specific role:

```typescript
// Backend
export function emitToRole(role: string, event: string, data: any) {
  io.to(`role:${role}`).emit(event, data);
}

// Example: Notify all online drivers about new delivery
emitToRole('DRIVER', 'delivery:new_request', {
  orderId: '123',
  pickupAddress: 'ABC Restaurant',
  deliveryAddress: '123 Main St',
  deliveryFee: 50,
});
```

**Frontend (Driver Dashboard)**:
```typescript
useEffect(() => {
  socket.on('delivery:new_request', (request) => {
    // Add to available requests
    setRequests((prev) => [request, ...prev]);
    
    // Show notification
    toast.info(`New delivery request - ETB ${request.deliveryFee}`);
    
    // Play sound
    playNotificationSound();
  });

  return () => {
    socket.off('delivery:new_request');
  };
}, [socket]);
```

### **3. Order-Specific Events**

Send events to everyone tracking a specific order:

```typescript
// Backend
export function emitToOrder(orderId: string, event: string, data: any) {
  io.to(`order:${orderId}`).emit(event, data);
}

// Example: Update driver location for order tracking
emitToOrder(orderId, 'driver:location:updated', {
  latitude: 9.0320,
  longitude: 38.7469,
  timestamp: new Date(),
});
```

**Frontend (Customer Tracking)**:
```typescript
useEffect(() => {
  // Join order-specific room
  socket.emit('join-order', orderId);

  socket.on('driver:location:updated', (location) => {
    // Update driver marker on map
    setDriverLocation({
      lat: location.latitude,
      lng: location.longitude,
    });
    
    // Calculate ETA
    updateETA(location);
  });

  return () => {
    socket.emit('leave-order', orderId);
    socket.off('driver:location:updated');
  };
}, [orderId, socket]);
```

### **4. Admin Broadcast**

Send events to all admins:

```typescript
// Backend
export function emitToAdmins(event: string, data: any) {
  io.to('role:ADMIN').to('role:ADMINISTRATOR').emit(event, data);
}

// Example: New order notification
emitToAdmins('order:created', {
  orderId: '123',
  customerId: 'user123',
  vendorId: 'vendor456',
  total: 500,
});
```

---

## 🎬 Real-Time Scenarios

### **Scenario 1: Customer Places Order**

**Step 1: Customer submits order**
```typescript
// Customer Dashboard
const placeOrder = async () => {
  const response = await fetch('/api/orders', {
    method: 'POST',
    body: JSON.stringify(orderData),
  });
  
  const order = await response.json();
  // No manual refresh needed - WebSocket will update
};
```

**Step 2: Backend processes order**
```typescript
// backend/src/modules/order/order.controller.ts
const order = await prisma.order.create({ data });

// Emit to customer
emitToUser(customerId, 'order:created', {
  orderId: order.id,
  status: order.status,
});

// Emit to vendor
emitToUser(vendorId, 'order:new', {
  orderId: order.id,
  total: order.total,
});

// Emit to admins
emitToAdmins('order:created', {
  orderId: order.id,
  customerId,
  vendorId,
});
```

**Step 3: All dashboards update automatically**
- ✅ Customer: Order appears in "My Orders"
- ✅ Vendor: Notification + order in "New Orders"
- ✅ Admin: Order count updates + order in list

---

### **Scenario 2: Vendor Confirms Order**

**Step 1: Vendor clicks "Confirm"**
```typescript
// Vendor Dashboard
const confirmOrder = async (orderId: string) => {
  await fetch(`/api/vendor/orders/${orderId}`, {
    method: 'PUT',
    body: JSON.stringify({ status: 'CONFIRMED' }),
  });
  // WebSocket will update automatically
};
```

**Step 2: Backend updates order**
```typescript
const order = await prisma.order.update({
  where: { id: orderId },
  data: { status: 'CONFIRMED' },
});

// Emit to customer
emitToUser(order.customerId, 'order:status:changed', {
  orderId,
  status: 'CONFIRMED',
});

// Emit to admins
emitToAdmins('order:status:changed', {
  orderId,
  status: 'CONFIRMED',
});
```

**Step 3: Updates propagate**
- ✅ Customer: Status changes to "Confirmed"
- ✅ Vendor: Order moves to "Active Orders"
- ✅ Admin: Status updated in real-time

---

### **Scenario 3: Driver Accepts Delivery**

**Step 1: Driver sees available requests**
```typescript
// Driver Dashboard
useEffect(() => {
  socket.on('delivery:new_request', (request) => {
    setAvailableRequests((prev) => [request, ...prev]);
  });
}, []);
```

**Step 2: Driver accepts**
```typescript
const acceptDelivery = async (requestId: string) => {
  await fetch(`/api/driver/requests/${requestId}/accept`, {
    method: 'POST',
  });
};
```

**Step 3: Backend assigns driver**
```typescript
await prisma.order.update({
  where: { id: orderId },
  data: { driverId, status: 'DRIVER_ASSIGNED' },
});

// Emit to customer
emitToUser(customerId, 'order:driver:assigned', {
  orderId,
  driverName,
  driverPhone,
});

// Emit to vendor
emitToUser(vendorId, 'order:driver:assigned', {
  orderId,
  driverName,
});

// Emit to other drivers (remove request)
emitToRole('DRIVER', 'delivery:request:taken', {
  requestId: orderId,
});

// Emit to accepting driver
emitToUser(driverId, 'delivery:accepted', {
  orderId,
  delivery: deliveryDetails,
});
```

**Step 4: Real-time updates**
- ✅ Customer: "Driver assigned - John Doe"
- ✅ Vendor: "Driver assigned for pickup"
- ✅ Accepting Driver: Request moves to "Active Deliveries"
- ✅ Other Drivers: Request disappears
- ✅ Admin: Driver assignment logged

---

### **Scenario 4: Live GPS Tracking**

**Step 1: Driver app sends location updates**
```typescript
// Driver Dashboard (auto-updates every 5 seconds)
useEffect(() => {
  if (!activeDelivery) return;

  const interval = setInterval(() => {
    navigator.geolocation.getCurrentPosition((position) => {
      const { latitude, longitude } = position.coords;
      
      fetch('/api/driver/location', {
        method: 'POST',
        body: JSON.stringify({
          deliveryId: activeDelivery.id,
          latitude,
          longitude,
        }),
      });
    });
  }, 5000);

  return () => clearInterval(interval);
}, [activeDelivery]);
```

**Step 2: Backend broadcasts location**
```typescript
await prisma.driver.update({
  where: { id: driverId },
  data: {
    currentLatitude: latitude,
    currentLongitude: longitude,
    lastLocationUpdate: new Date(),
  },
});

// Emit to customer
emitToUser(customerId, 'driver:location:updated', {
  orderId,
  latitude,
  longitude,
  timestamp: new Date(),
});

// Emit to order room
emitToOrder(orderId, 'driver:location:updated', {
  latitude,
  longitude,
});
```

**Step 3: Customer sees live map**
```typescript
// Customer Dashboard (Tracking Page)
useEffect(() => {
  socket.on('driver:location:updated', (location) => {
    // Update driver marker
    setDriverLocation({
      lat: location.latitude,
      lng: location.longitude,
    });
    
    // Calculate ETA
    const eta = calculateETA(
      location,
      deliveryLocation
    );
    setEstimatedTime(eta);
  });
}, []);
```

---

## 📊 Dashboard-Specific Integrations

### **Customer Dashboard**

**Key Real-Time Features**:
1. **Order Status Updates**: Automatic status changes
2. **Driver Tracking**: Live GPS location
3. **Notifications**: New messages, promotions
4. **Cart Sync**: Cart updates across devices

**WebSocket Events**:
```typescript
// Order updates
socket.on('order:status:changed', handleOrderStatus);
socket.on('order:driver:assigned', handleDriverAssigned);

// Tracking
socket.on('driver:location:updated', updateMap);

// Notifications
socket.on('notification:new', showNotification);
```

---

### **Vendor Dashboard**

**Key Real-Time Features**:
1. **New Orders**: Instant order notifications
2. **Order Management**: Real-time status updates
3. **Earnings**: Live revenue calculations
4. **Customer Messages**: Real-time chat

**WebSocket Events**:
```typescript
// Orders
socket.on('order:new', handleNewOrder);
socket.on('order:status:changed', updateOrderStatus);

// Payments
socket.on('payment:received', updateEarnings);

// Messages
socket.on('message:new', showMessage);
```

---

### **Driver Dashboard**

**Key Real-Time Features**:
1. **Delivery Requests**: Available deliveries
2. **Active Deliveries**: Current jobs
3. **Earnings**: Real-time earning updates
4. **Navigation**: GPS guidance

**WebSocket Events**:
```typescript
// Delivery requests
socket.on('delivery:new_request', addRequest);
socket.on('delivery:request:taken', removeRequest);

// Active deliveries
socket.on('delivery:accepted', addActiveDelivery);
socket.on('delivery:completed', updateEarnings);

// Status
socket.on('driver:status:changed', updateOnlineStatus);
```

---

### **Admin Dashboard**

**Key Real-Time Features**:
1. **System Overview**: Live statistics
2. **Order Monitoring**: All orders real-time
3. **User Activity**: Live user tracking
4. **Alerts**: Fraud detection, issues

**WebSocket Events**:
```typescript
// Orders
socket.on('order:created', updateStats);
socket.on('order:status:changed', updateOrderList);

// Users
socket.on('user:registered', addNewUser);
socket.on('driver:status:changed', updateDriverStatus);

// Approvals
socket.on('approval:vendor:pending', showApprovalAlert);
socket.on('approval:driver:pending', showApprovalAlert);

// Payments
socket.on('payment:received', updateRevenue);
```

---

## 🔧 Testing Real-Time Integration

### **1. Order Flow Test**

```bash
# Terminal 1: Start backend
cd backend
npm run dev

# Terminal 2: Start frontend
cd frontend
npm run dev

# Open 4 browser windows:
# 1. Customer Dashboard (localhost:3001/dashboard)
# 2. Vendor Dashboard (localhost:3001/vendor-dashboard)
# 3. Driver Dashboard (localhost:3001/driver-dashboard)
# 4. Admin Dashboard (localhost:3001/admin)

# Test flow:
# 1. Customer places order → Check all 4 dashboards
# 2. Vendor confirms → Check customer + admin
# 3. Driver accepts → Check all 4
# 4. Driver delivers → Check all 4
```

### **2. WebSocket Connection Test**

```typescript
// Browser console
const socket = io('http://localhost:4000', {
  auth: { token: 'YOUR_JWT_TOKEN' },
});

socket.on('connect', () => console.log('Connected'));
socket.on('order:new', (data) => console.log('New order:', data));
```

---

## 🚀 Performance Optimization

### **1. Event Throttling**

```typescript
// Throttle GPS updates (max 1 per 5 seconds)
const throttledLocationUpdate = throttle(() => {
  socket.emit('driver:location', location);
}, 5000);
```

### **2. Selective Subscriptions**

```typescript
// Only subscribe to relevant events
useEffect(() => {
  if (userRole === 'CUSTOMER') {
    socket.on('order:status:changed', handler);
  } else if (userRole === 'DRIVER') {
    socket.on('delivery:new_request', handler);
  }
}, [userRole]);
```

### **3. Connection Management**

```typescript
// Disconnect on page unload
useEffect(() => {
  return () => {
    socket.disconnect();
  };
}, []);
```

---

## 🎯 Summary

✅ **4 Dashboards Fully Integrated**
- Customer, Vendor, Driver, Admin all connected
- Real-time updates across all dashboards
- No manual refresh needed

✅ **WebSocket Infrastructure**
- JWT authentication
- Room-based targeting
- Auto-reconnection
- Error handling

✅ **Complete Order Flow**
- Customer → Vendor → Driver → Delivery
- Payment integration
- GPS tracking
- Notifications

✅ **Production-Ready**
- Secure & fast
- Mobile responsive
- Professional UI
- Advanced features

**All 4 dashboards work together seamlessly with real-time data flow!** 🚀
