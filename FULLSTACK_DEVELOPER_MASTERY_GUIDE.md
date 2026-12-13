# 🚀 Complete Fullstack Developer Mastery Guide

> **The Ultimate Roadmap to Becoming a World-Class, In-Demand Fullstack Developer in 2026**

---

## 📋 Table of Contents

1. [Foundation: Core Computer Science](#foundation-core-computer-science)
2. [Frontend Development Mastery](#frontend-development-mastery)
3. [Backend Development Mastery](#backend-development-mastery)
4. [Database & Data Management](#database--data-management)
5. [DevOps & Infrastructure](#devops--infrastructure)
6. [System Design & Architecture](#system-design--architecture)
7. [Security Best Practices](#security-best-practices)
8. [Testing & Quality Assurance](#testing--quality-assurance)
9. [Performance Optimization](#performance-optimization)
10. [Modern Development Practices](#modern-development-practices)
11. [Soft Skills & Career Development](#soft-skills--career-development)
12. [Real-World Project Portfolio](#real-world-project-portfolio)

---

## 🎯 Foundation: Core Computer Science

### Must-Know Fundamentals

#### 1. Data Structures
- **Arrays & Linked Lists**
  - Dynamic arrays, circular buffers
  - Singly/doubly linked lists
  - Skip lists
  
- **Stacks & Queues**
  - LIFO/FIFO principles
  - Priority queues
  - Deques (double-ended queues)

- **Trees**
  - Binary trees, BST
  - AVL trees, Red-Black trees
  - B-trees, B+ trees (database indexes)
  - Tries (prefix trees)
  - Segment trees, Fenwick trees

- **Hash Tables**
  - Hash functions
  - Collision resolution (chaining, open addressing)
  - Load factor and resizing
  - Distributed hash tables (DHT)

- **Graphs**
  - Adjacency matrix/list
  - BFS, DFS
  - Shortest path (Dijkstra, Bellman-Ford, Floyd-Warshall)
  - Minimum spanning tree (Kruskal, Prim)
  - Topological sort

- **Heaps**
  - Min-heap, Max-heap
  - Binary heap, Fibonacci heap
  - Heap sort

#### 2. Algorithms

**Sorting & Searching:**
- Quick sort, Merge sort, Heap sort
- Binary search, Interpolation search
- Radix sort, Counting sort

**Dynamic Programming:**
- Memoization vs Tabulation
- Common patterns (knapsack, LCS, LIS, etc.)
- State space reduction

**Greedy Algorithms:**
- Activity selection
- Huffman coding
- Fractional knapsack

**Graph Algorithms:**
- DFS/BFS traversal
- Shortest path algorithms
- Network flow (Ford-Fulkerson, Dinic's)
- Strongly connected components

**String Algorithms:**
- KMP, Rabin-Karp
- Z-algorithm
- Suffix arrays/trees
- Aho-Corasick

#### 3. Complexity Analysis

- **Big O Notation**
  - Time complexity: O(1), O(log n), O(n), O(n log n), O(n²), O(2ⁿ)
  - Space complexity
  - Amortized analysis

- **Trade-offs**
  - Time vs Space
  - Latency vs Throughput
  - Consistency vs Availability (CAP theorem)

#### 4. Operating Systems Concepts

- **Process & Threads**
  - Multithreading, Concurrency
  - Race conditions, Deadlocks
  - Synchronization (mutexes, semaphores)
  - Thread pools

- **Memory Management**
  - Stack vs Heap
  - Garbage collection
  - Memory leaks
  - Virtual memory, Paging

- **File Systems**
  - Inodes, Directory structures
  - File permissions
  - Journaling

#### 5. Networking Fundamentals

- **OSI Model & TCP/IP**
  - Application, Transport, Network, Data Link layers
  - HTTP/HTTPS, WebSockets
  - TCP vs UDP
  - DNS, CDN

- **Network Security**
  - SSL/TLS
  - Firewalls, VPN
  - DDoS protection

---

## 💻 Frontend Development Mastery

### 1. Core Technologies (Essential)

#### HTML5
```html
<!-- Semantic HTML -->
<header>, <nav>, <main>, <article>, <section>, <aside>, <footer>

<!-- Forms & Validation -->
<input type="email" required pattern="...">

<!-- Media Elements -->
<video>, <audio>, <canvas>, <svg>

<!-- Accessibility (WCAG 2.1) -->
<button aria-label="...">
<img alt="...">
<nav role="navigation">
```

**Key Concepts:**
- Semantic markup
- SEO-friendly structure
- Accessibility (ARIA, keyboard navigation)
- Forms & validation
- Meta tags (Open Graph, Twitter Cards)

#### CSS3 & Modern Styling

**Core CSS:**
```css
/* Flexbox */
.container {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

/* Grid */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

/* Custom Properties (CSS Variables) */
:root {
  --primary-color: #3498db;
  --spacing-unit: 8px;
}

/* Animations */
@keyframes slideIn {
  from { transform: translateX(-100%); }
  to { transform: translateX(0); }
}

/* Media Queries (Mobile-First) */
@media (min-width: 768px) {
  .container { padding: 2rem; }
}
```

**Advanced Concepts:**
- CSS-in-JS (styled-components, Emotion)
- Utility-first CSS (Tailwind CSS)
- CSS Modules
- PostCSS, Sass/SCSS
- CSS Grid & Flexbox mastery
- Responsive design (mobile-first)
- CSS animations & transitions
- Dark mode implementation

#### JavaScript (ES6+)

**Modern JavaScript:**
```javascript
// Destructuring
const { name, age } = user;
const [first, ...rest] = array;

// Spread/Rest operators
const newArray = [...oldArray, newItem];
const merged = { ...obj1, ...obj2 };

// Arrow functions
const add = (a, b) => a + b;

// Template literals
const message = `Hello ${name}!`;

// Promises & Async/Await
async function fetchData() {
  try {
    const response = await fetch(url);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(error);
  }
}

// Optional chaining & Nullish coalescing
const value = obj?.prop?.nested ?? defaultValue;

// Modules (ES6)
import { component } from './module';
export default MyComponent;

// Classes
class User {
  constructor(name) {
    this.name = name;
  }
  
  greet() {
    return `Hello, ${this.name}`;
  }
}

// Closures
function createCounter() {
  let count = 0;
  return {
    increment: () => ++count,
    decrement: () => --count,
    value: () => count
  };
}

// Higher-order functions
const doubled = numbers.map(n => n * 2);
const filtered = users.filter(u => u.age > 18);
const total = prices.reduce((sum, price) => sum + price, 0);

// Promises.all / Promise.race
const results = await Promise.all([fetch1(), fetch2(), fetch3()]);

// WeakMap / WeakSet (memory management)
const cache = new WeakMap();
```

**Core Concepts:**
- Event loop & Call stack
- Prototypes & Inheritance
- Closure & Scope
- this keyword
- Hoisting
- Event delegation
- Debouncing & Throttling
- Web APIs (Fetch, Storage, Notifications)
- Error handling
- Memory management

### 2. Frontend Frameworks/Libraries

#### React.js (Most Popular)

**Core Concepts:**
```jsx
// Functional Components & Hooks
import { useState, useEffect, useContext, useRef } from 'react';

function Counter() {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    document.title = `Count: ${count}`;
  }, [count]);
  
  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}

// Custom Hooks
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : initialValue;
  });
  
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  
  return [value, setValue];
}

// Context API
const ThemeContext = React.createContext();

function App() {
  const [theme, setTheme] = useState('light');
  
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <ThemedComponent />
    </ThemeContext.Provider>
  );
}

// useReducer for complex state
function reducer(state, action) {
  switch (action.type) {
    case 'INCREMENT':
      return { count: state.count + 1 };
    case 'DECREMENT':
      return { count: state.count - 1 };
    default:
      return state;
  }
}

function Counter() {
  const [state, dispatch] = useReducer(reducer, { count: 0 });
  
  return (
    <>
      <p>Count: {state.count}</p>
      <button onClick={() => dispatch({ type: 'INCREMENT' })}>+</button>
    </>
  );
}

// React.memo for performance
const ExpensiveComponent = React.memo(({ data }) => {
  return <div>{/* expensive render */}</div>;
});

// Error Boundaries
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true };
  }
  
  render() {
    if (this.state.hasError) {
      return <h1>Something went wrong.</h1>;
    }
    return this.props.children;
  }
}
```

**Advanced Topics:**
- Server Components (React 18+)
- Suspense & Concurrent Mode
- Code splitting & Lazy loading
- Performance optimization (useMemo, useCallback)
- State management (Redux, Zustand, Jotai, Recoil)
- React Query / TanStack Query (data fetching)
- React Hook Form (form management)
- Testing (Jest, React Testing Library)

#### Next.js (React Meta-Framework)

```javascript
// App Router (Next.js 13+)
// app/page.tsx - Server Component by default
export default async function Home() {
  const data = await fetch('https://api.example.com/data');
  return <div>{/* render data */}</div>;
}

// Client Component
'use client';
import { useState } from 'react';

export default function ClientComponent() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}

// API Routes
// app/api/users/route.ts
export async function GET(request: Request) {
  const users = await db.user.findMany();
  return Response.json(users);
}

// Dynamic Routes
// app/blog/[slug]/page.tsx
export default function BlogPost({ params }: { params: { slug: string } }) {
  return <article>{params.slug}</article>;
}

// Metadata for SEO
export const metadata = {
  title: 'My Page',
  description: 'Page description',
  openGraph: {
    title: 'My Page',
    description: 'OG description',
    images: ['/og-image.jpg'],
  },
};

// Server Actions
'use server';
export async function createUser(formData: FormData) {
  const name = formData.get('name');
  await db.user.create({ data: { name } });
  revalidatePath('/users');
}
```

**Key Features:**
- File-based routing
- Server-side rendering (SSR)
- Static site generation (SSG)
- Incremental static regeneration (ISR)
- API routes
- Image optimization
- Font optimization
- Middleware
- Edge functions

#### Vue.js (Alternative)

```vue
<template>
  <div>
    <h1>{{ message }}</h1>
    <button @click="increment">Count: {{ count }}</button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';

const message = ref('Hello Vue 3!');
const count = ref(0);

const doubled = computed(() => count.value * 2);

function increment() {
  count.value++;
}

onMounted(() => {
  console.log('Component mounted');
});
</script>

<style scoped>
h1 { color: #42b983; }
</style>
```

#### TypeScript (Essential)

```typescript
// Type annotations
let name: string = 'John';
let age: number = 30;
let isActive: boolean = true;

// Interfaces
interface User {
  id: string;
  name: string;
  email: string;
  age?: number; // optional
}

// Type aliases
type Status = 'pending' | 'active' | 'inactive';

// Generics
function identity<T>(arg: T): T {
  return arg;
}

// Utility types
type Partial<T> = { [P in keyof T]?: T[P] };
type Required<T> = { [P in keyof T]-?: T[P] };
type Pick<T, K extends keyof T> = { [P in K]: T[P] };
type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;

// Advanced types
type ApiResponse<T> = {
  data: T;
  status: number;
  message: string;
};

async function fetchUser(id: string): Promise<ApiResponse<User>> {
  const response = await fetch(`/api/users/${id}`);
  return response.json();
}

// Type guards
function isUser(obj: any): obj is User {
  return 'id' in obj && 'name' in obj;
}

// Discriminated unions
type Shape =
  | { kind: 'circle'; radius: number }
  | { kind: 'square'; size: number }
  | { kind: 'rectangle'; width: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case 'circle':
      return Math.PI * shape.radius ** 2;
    case 'square':
      return shape.size ** 2;
    case 'rectangle':
      return shape.width * shape.height;
  }
}
```

### 3. Frontend Tools & Ecosystem

#### Build Tools
- **Vite** - Modern, fast build tool
- **Webpack** - Module bundler
- **esbuild** - Ultra-fast bundler
- **Rollup** - Library bundler
- **Turbopack** - Next.js bundler

#### Package Managers
- **npm** - Default Node package manager
- **yarn** - Facebook's package manager
- **pnpm** - Efficient disk space usage
- **bun** - Fast all-in-one toolkit

#### State Management
- **Redux Toolkit** - Predictable state container
- **Zustand** - Lightweight state management
- **Jotai** - Atomic state management
- **Recoil** - React state library
- **MobX** - Simple, scalable state management
- **Context API** - Built-in React

#### Data Fetching
- **React Query / TanStack Query** - Server state management
- **SWR** - React Hooks for data fetching
- **Apollo Client** - GraphQL client
- **Axios** - Promise-based HTTP client
- **Fetch API** - Native browser API

#### UI Component Libraries
- **Material-UI (MUI)** - React components
- **Ant Design** - Enterprise UI
- **Chakra UI** - Simple, modular
- **shadcn/ui** - Re-usable components
- **Headless UI** - Unstyled accessible components
- **Radix UI** - Low-level UI primitives

#### Styling Solutions
- **Tailwind CSS** - Utility-first CSS
- **styled-components** - CSS-in-JS
- **Emotion** - CSS-in-JS library
- **CSS Modules** - Scoped CSS
- **Sass/SCSS** - CSS preprocessor

#### Testing
- **Jest** - JavaScript testing framework
- **React Testing Library** - React component testing
- **Vitest** - Vite-native testing
- **Cypress** - E2E testing
- **Playwright** - Cross-browser testing
- **Testing Library** - DOM testing utilities

---

## 🔧 Backend Development Mastery

### 1. Core Backend Technologies

#### Node.js & JavaScript Backend

**Express.js (Most Popular):**
```javascript
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

const app = express();

// Middleware
app.use(helmet()); // Security headers
app.use(cors()); // CORS
app.use(express.json()); // JSON parsing
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Routes
app.get('/api/users', async (req, res) => {
  try {
    const users = await db.user.findMany();
    res.json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(3000, () => console.log('Server running on port 3000'));
```

**NestJS (TypeScript, Enterprise):**
```typescript
// user.controller.ts
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { UserService } from './user.service';

@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  async findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Post()
  async create(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }
}

// user.service.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.user.findMany();
  }

  async findOne(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async create(data: CreateUserDto) {
    return this.prisma.user.create({ data });
  }
}
```

**Fastify (Performance-focused):**
```javascript
import Fastify from 'fastify';

const fastify = Fastify({ logger: true });

// Schema validation
const schema = {
  body: {
    type: 'object',
    properties: {
      name: { type: 'string' },
      email: { type: 'string', format: 'email' }
    },
    required: ['name', 'email']
  }
};

fastify.post('/users', { schema }, async (request, reply) => {
  const user = await db.user.create({ data: request.body });
  return { success: true, data: user };
});

await fastify.listen({ port: 3000 });
```

#### Python Backend

**FastAPI (Modern, Fast):**
```python
from fastapi import FastAPI, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional
import uvicorn

app = FastAPI()

# Pydantic models for validation
class User(BaseModel):
    id: int
    name: str
    email: str
    age: Optional[int] = None

class UserCreate(BaseModel):
    name: str
    email: str
    age: Optional[int] = None

# In-memory database (use real DB in production)
users_db = []

@app.get("/")
async def root():
    return {"message": "Hello World"}

@app.get("/users", response_model=List[User])
async def get_users():
    return users_db

@app.get("/users/{user_id}", response_model=User)
async def get_user(user_id: int):
    user = next((u for u in users_db if u.id == user_id), None)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user

@app.post("/users", response_model=User, status_code=201)
async def create_user(user: UserCreate):
    new_user = User(id=len(users_db) + 1, **user.dict())
    users_db.append(new_user)
    return new_user

# Dependency injection
async def get_current_user(token: str = Depends(oauth2_scheme)):
    # Validate token and return user
    pass

@app.get("/me", response_model=User)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
```

**Django (Full-featured):**
```python
# models.py
from django.db import models

class User(models.Model):
    name = models.CharField(max_length=200)
    email = models.EmailField(unique=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'users'
        ordering = ['-created_at']

# views.py
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    
    @action(detail=False, methods=['get'])
    def recent(self, request):
        recent_users = self.queryset.order_by('-created_at')[:10]
        serializer = self.get_serializer(recent_users, many=True)
        return Response(serializer.data)

# serializers.py
from rest_framework import serializers

class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'name', 'email', 'created_at']
        read_only_fields = ['id', 'created_at']
```

#### Go (Golang)

```go
package main

import (
    "encoding/json"
    "log"
    "net/http"
    "github.com/gorilla/mux"
)

type User struct {
    ID    string `json:"id"`
    Name  string `json:"name"`
    Email string `json:"email"`
}

var users []User

func getUsers(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(users)
}

func getUser(w http.ResponseWriter, r *http.Request) {
    params := mux.Vars(r)
    for _, user := range users {
        if user.ID == params["id"] {
            json.NewEncoder(w).Encode(user)
            return
        }
    }
    w.WriteHeader(http.StatusNotFound)
    json.NewEncoder(w).Encode(map[string]string{"error": "User not found"})
}

func createUser(w http.ResponseWriter, r *http.Request) {
    var user User
    json.NewDecoder(r.Body).Decode(&user)
    users = append(users, user)
    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(http.StatusCreated)
    json.NewEncoder(w).Encode(user)
}

func main() {
    router := mux.NewRouter()
    
    router.HandleFunc("/users", getUsers).Methods("GET")
    router.HandleFunc("/users/{id}", getUser).Methods("GET")
    router.HandleFunc("/users", createUser).Methods("POST")
    
    log.Fatal(http.ListenAndServe(":8000", router))
}
```

### 2. RESTful API Design

**Best Practices:**
```
# Resource naming (plural nouns)
GET    /api/users              # Get all users
GET    /api/users/:id          # Get specific user
POST   /api/users              # Create user
PUT    /api/users/:id          # Update user (full)
PATCH  /api/users/:id          # Update user (partial)
DELETE /api/users/:id          # Delete user

# Nested resources
GET    /api/users/:id/posts    # Get user's posts
POST   /api/users/:id/posts    # Create post for user

# Filtering, sorting, pagination
GET /api/users?role=admin&sort=name&page=2&limit=20

# Versioning
GET /api/v1/users
GET /api/v2/users

# HTTP Status Codes
200 OK                          # Success
201 Created                     # Resource created
204 No Content                  # Success, no body
400 Bad Request                 # Invalid input
401 Unauthorized                # Not authenticated
403 Forbidden                   # Not authorized
404 Not Found                   # Resource not found
422 Unprocessable Entity        # Validation error
429 Too Many Requests           # Rate limit exceeded
500 Internal Server Error       # Server error
503 Service Unavailable         # Server overloaded
```

**Response Format:**
```json
{
  "success": true,
  "data": {
    "id": "123",
    "name": "John Doe",
    "email": "john@example.com"
  },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100
  }
}

// Error response
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid email format",
    "details": {
      "field": "email",
      "value": "invalid-email"
    }
  }
}
```

### 3. GraphQL

```typescript
// Schema definition
type User {
  id: ID!
  name: String!
  email: String!
  posts: [Post!]!
}

type Post {
  id: ID!
  title: String!
  content: String!
  author: User!
}

type Query {
  user(id: ID!): User
  users: [User!]!
  post(id: ID!): Post
  posts: [Post!]!
}

type Mutation {
  createUser(name: String!, email: String!): User!
  updateUser(id: ID!, name: String, email: String): User!
  deleteUser(id: ID!): Boolean!
}

// Resolvers (Apollo Server)
const resolvers = {
  Query: {
    users: () => db.user.findMany(),
    user: (_, { id }) => db.user.findUnique({ where: { id } }),
  },
  Mutation: {
    createUser: (_, { name, email }) => {
      return db.user.create({ data: { name, email } });
    },
  },
  User: {
    posts: (parent) => {
      return db.post.findMany({ where: { authorId: parent.id } });
    },
  },
};

// Client query
const GET_USERS = gql`
  query GetUsers {
    users {
      id
      name
      email
      posts {
        id
        title
      }
    }
  }
`;
```

### 4. Authentication & Authorization

**JWT Authentication:**
```javascript
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// Register
async function register(req, res) {
  const { email, password } = req.body;
  
  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);
  
  // Create user
  const user = await db.user.create({
    data: { email, password: hashedPassword }
  });
  
  // Generate tokens
  const accessToken = jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET,
    { expiresIn: '15m' }
  );
  
  const refreshToken = jwt.sign(
    { userId: user.id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: '7d' }
  );
  
  // Store refresh token
  await db.refreshToken.create({
    data: { token: refreshToken, userId: user.id }
  });
  
  res.json({ accessToken, refreshToken });
}

// Login
async function login(req, res) {
  const { email, password } = req.body;
  
  const user = await db.user.findUnique({ where: { email } });
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  // Generate tokens (same as register)
  // ...
}

// Middleware
function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Role-based authorization
function authorize(...roles) {
  return async (req, res, next) => {
    const user = await db.user.findUnique({ where: { id: req.userId } });
    
    if (!roles.includes(user.role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    
    next();
  };
}

// Usage
app.post('/api/users', authenticate, authorize('ADMIN'), createUser);
```

**OAuth 2.0 / Social Login:**
```javascript
import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: '/auth/google/callback'
  },
  async (accessToken, refreshToken, profile, done) => {
    // Find or create user
    let user = await db.user.findUnique({ 
      where: { googleId: profile.id } 
    });
    
    if (!user) {
      user = await db.user.create({
        data: {
          googleId: profile.id,
          email: profile.emails[0].value,
          name: profile.displayName
        }
      });
    }
    
    done(null, user);
  }
));

app.get('/auth/google', 
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/login' }),
  (req, res) => {
    // Generate JWT and redirect
    const token = generateToken(req.user);
    res.redirect(`/dashboard?token=${token}`);
  }
);
```

---

## 🗄️ Database & Data Management

### 1. SQL Databases

#### PostgreSQL (Most Popular)

```sql
-- Create tables with constraints
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'USER',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP NULL
);

CREATE TABLE posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(500) NOT NULL,
  content TEXT NOT NULL,
  author_id UUID NOT NULL,
  status VARCHAR(50) DEFAULT 'draft',
  published_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_posts_author ON posts(author_id);
CREATE INDEX idx_posts_published ON posts(published_at) WHERE status = 'published';

-- Full-text search
CREATE INDEX idx_posts_fulltext ON posts USING GIN(to_tsvector('english', title || ' ' || content));

-- Complex queries
SELECT 
  u.id,
  u.name,
  COUNT(p.id) as post_count,
  AVG(p.views) as avg_views
FROM users u
LEFT JOIN posts p ON u.id = p.author_id
WHERE u.created_at > NOW() - INTERVAL '30 days'
GROUP BY u.id, u.name
HAVING COUNT(p.id) > 5
ORDER BY post_count DESC
LIMIT 10;

-- Window functions
SELECT 
  name,
  salary,
  department,
  AVG(salary) OVER (PARTITION BY department) as dept_avg,
  RANK() OVER (PARTITION BY department ORDER BY salary DESC) as dept_rank
FROM employees;

-- CTEs (Common Table Expressions)
WITH recent_posts AS (
  SELECT * FROM posts 
  WHERE published_at > NOW() - INTERVAL '7 days'
),
active_authors AS (
  SELECT author_id, COUNT(*) as post_count
  FROM recent_posts
  GROUP BY author_id
  HAVING COUNT(*) >= 3
)
SELECT u.*, aa.post_count
FROM users u
JOIN active_authors aa ON u.id = aa.author_id;

-- Transactions
BEGIN;
  UPDATE accounts SET balance = balance - 100 WHERE id = 'sender';
  UPDATE accounts SET balance = balance + 100 WHERE id = 'receiver';
  INSERT INTO transactions (from_id, to_id, amount) VALUES ('sender', 'receiver', 100);
COMMIT;
```

**Advanced PostgreSQL:**
- **JSONB for semi-structured data**
```sql
CREATE TABLE events (
  id UUID PRIMARY KEY,
  data JSONB NOT NULL
);

CREATE INDEX idx_events_data ON events USING GIN(data);

-- Query JSONB
SELECT * FROM events WHERE data @> '{"type": "click"}';
SELECT * FROM events WHERE data->>'user_id' = '123';
```

- **Partitioning for large tables**
```sql
CREATE TABLE measurements (
  time TIMESTAMP NOT NULL,
  value FLOAT NOT NULL
) PARTITION BY RANGE (time);

CREATE TABLE measurements_2024_01 PARTITION OF measurements
  FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');
```

#### MySQL/MariaDB

```sql
-- Similar to PostgreSQL but with differences
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 2. NoSQL Databases

#### MongoDB

```javascript
// Mongoose schema
import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  name: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true,
    select: false // Don't return in queries by default
  },
  role: {
    type: String,
    enum: ['USER', 'ADMIN'],
    default: 'USER'
  },
  profile: {
    bio: String,
    avatar: String,
    social: {
      twitter: String,
      github: String
    }
  }
}, {
  timestamps: true // Adds createdAt and updatedAt
});

// Indexes
userSchema.index({ email: 1 });
userSchema.index({ 'profile.social.twitter': 1 });

// Virtual properties
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Methods
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Static methods
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email });
};

// Middleware (hooks)
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

const User = mongoose.model('User', userSchema);

// Queries
const users = await User.find({ role: 'ADMIN' })
  .select('name email')
  .sort({ createdAt: -1 })
  .limit(10);

// Aggregation pipeline
const stats = await User.aggregate([
  { $match: { role: 'USER' } },
  { $group: {
      _id: '$country',
      count: { $sum: 1 },
      avgAge: { $avg: '$age' }
    }
  },
  { $sort: { count: -1 } }
]);
```

#### Redis (Caching & Session Store)

```javascript
import Redis from 'ioredis';

const redis = new Redis({
  host: 'localhost',
  port: 6379,
  password: process.env.REDIS_PASSWORD
});

// String operations
await redis.set('user:123', JSON.stringify(user));
const cached = await redis.get('user:123');

// With expiration (TTL)
await redis.setex('session:abc', 3600, JSON.stringify(session)); // 1 hour

// Hash operations
await redis.hset('user:123', {
  name: 'John',
  email: 'john@example.com',
  age: 30
});
await redis.hget('user:123', 'name');

// List operations (queues)
await redis.rpush('queue:emails', JSON.stringify(emailJob));
const job = await redis.lpop('queue:emails');

// Set operations
await redis.sadd('online:users', 'user123', 'user456');
await redis.sismember('online:users', 'user123'); // Check membership
const onlineUsers = await redis.smembers('online:users');

// Sorted sets (leaderboards)
await redis.zadd('leaderboard', 100, 'user123');
await redis.zincrby('leaderboard', 10, 'user123'); // Increment score
const top10 = await redis.zrevrange('leaderboard', 0, 9, 'WITHSCORES');

// Pub/Sub
await redis.subscribe('notifications');
redis.on('message', (channel, message) => {
  console.log(`Received from ${channel}:`, message);
});

// In another connection
await redis.publish('notifications', JSON.stringify({ type: 'alert' }));

// Transactions
const pipeline = redis.pipeline();
pipeline.incr('counter');
pipeline.expire('counter', 60);
await pipeline.exec();
```

### 3. ORMs & Query Builders

#### Prisma (TypeScript ORM)

```typescript
// schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  posts     Post[]
  profile   Profile?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([email])
  @@map("users")
}

model Post {
  id        String   @id @default(uuid())
  title     String
  content   String   @db.Text
  published Boolean  @default(false)
  author    User     @relation(fields: [authorId], references: [id])
  authorId  String
  tags      Tag[]

  @@index([authorId])
  @@map("posts")
}

model Profile {
  id     String @id @default(uuid())
  bio    String?
  user   User   @relation(fields: [userId], references: [id])
  userId String @unique
}

model Tag {
  id    String @id @default(uuid())
  name  String @unique
  posts Post[]
}

// Usage
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// CRUD operations
const user = await prisma.user.create({
  data: {
    email: 'john@example.com',
    name: 'John Doe',
    posts: {
      create: [
        { title: 'First Post', content: 'Hello World!' }
      ]
    }
  },
  include: { posts: true }
});

// Find with relations
const usersWithPosts = await prisma.user.findMany({
  where: {
    posts: {
      some: {
        published: true
      }
    }
  },
  include: {
    posts: {
      where: { published: true },
      orderBy: { createdAt: 'desc' }
    },
    profile: true
  }
});

// Update
await prisma.user.update({
  where: { id: 'user-id' },
  data: { name: 'Jane Doe' }
});

// Transactions
await prisma.$transaction([
  prisma.user.create({ data: { email: 'user1@example.com', name: 'User 1' } }),
  prisma.user.create({ data: { email: 'user2@example.com', name: 'User 2' } })
]);

// Raw queries (when needed)
const users = await prisma.$queryRaw`
  SELECT * FROM users WHERE created_at > NOW() - INTERVAL '7 days'
`;
```

#### TypeORM

```typescript
import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  name: string;

  @OneToMany(() => Post, post => post.author)
  posts: Post[];

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}

@Entity('posts')
export class Post {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column('text')
  content: string;

  @ManyToOne(() => User, user => user.posts)
  author: User;
}

// Repository pattern
const userRepository = dataSource.getRepository(User);

const user = await userRepository.findOne({
  where: { email: 'john@example.com' },
  relations: ['posts']
});

// Query builder
const users = await userRepository
  .createQueryBuilder('user')
  .leftJoinAndSelect('user.posts', 'post')
  .where('user.createdAt > :date', { date: new Date('2024-01-01') })
  .orderBy('user.name', 'ASC')
  .getMany();
```

---

## ☁️ DevOps & Infrastructure

### 1. Version Control (Git)

```bash
# Essential Git commands
git init
git clone <url>
git status
git add .
git commit -m "message"
git push origin main
git pull origin main

# Branching
git checkout -b feature/new-feature
git merge feature/new-feature
git rebase main

# Stashing
git stash
git stash pop

# Viewing history
git log --oneline --graph --all
git diff

# Undoing changes
git reset --hard HEAD~1  # Dangerous!
git revert <commit-hash> # Safe

# Interactive rebase (clean history)
git rebase -i HEAD~5

# Cherry-pick
git cherry-pick <commit-hash>

# Git workflows
# Feature Branch Workflow
# Gitflow Workflow
# Forking Workflow
```


**Best Practices:**
- Write clear, descriptive commit messages
- Commit often, push regularly
- Use branches for features
- Never commit sensitive data (.env, secrets)
- Use .gitignore properly
- Code review via Pull Requests
- Keep main/master branch stable

### 2. Containerization (Docker)

```dockerfile
# Dockerfile (Node.js example)
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy application files
COPY . .

# Build (if needed)
RUN npm run build

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node healthcheck.js

# Run application
CMD ["node", "dist/index.js"]

# Multi-stage build (optimization)
# Stage 1: Build
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Production
FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY package*.json ./
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:pass@db:5432/mydb
    depends_on:
      - db
      - redis
    restart: unless-stopped
    networks:
      - app-network

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=mydb
    volumes:
      - postgres-data:/var/lib/postgresql/data
    networks:
      - app-network

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    networks:
      - app-network

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    networks:
      - app-network

volumes:
  postgres-data:
  redis-data:

networks:
  app-network:
    driver: bridge
```

**Docker Commands:**
```bash
# Build image
docker build -t myapp:latest .

# Run container
docker run -d -p 3000:3000 --name myapp myapp:latest

# View logs
docker logs -f myapp

# Execute command in container
docker exec -it myapp sh

# Stop/remove
docker stop myapp
docker rm myapp

# Docker Compose
docker-compose up -d
docker-compose down
docker-compose logs -f

# Clean up
docker system prune -a
```

### 3. CI/CD Pipelines

#### GitHub Actions

```yaml
# .github/workflows/ci.yml
name: CI/CD Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run linter
        run: npm run lint
      
      - name: Run tests
        run: npm test
        env:
          DATABASE_URL: postgresql://postgres:postgres@localhost:5432/test
      
      - name: Build
        run: npm run build
      
      - name: Upload coverage
        uses: codecov/codecov-action@v3
  
  deploy:
    needs: test
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to production
        env:
          SSH_PRIVATE_KEY: ${{ secrets.SSH_PRIVATE_KEY }}
        run: |
          echo "$SSH_PRIVATE_KEY" > deploy_key
          chmod 600 deploy_key
          ssh -i deploy_key user@server 'cd /app && git pull && npm install && npm run build && pm2 restart app'
```

#### GitLab CI

```yaml
# .gitlab-ci.yml
stages:
  - test
  - build
  - deploy

variables:
  DOCKER_DRIVER: overlay2
  DOCKER_TLS_CERTDIR: ""

test:
  stage: test
  image: node:18
  services:
    - postgres:15
  variables:
    POSTGRES_DB: test
    POSTGRES_USER: test
    POSTGRES_PASSWORD: test
    DATABASE_URL: postgresql://test:test@postgres:5432/test
  script:
    - npm ci
    - npm run lint
    - npm test
    - npm run build
  coverage: '/Statements\s+:\s+(\d+\.\d+)%/'
  artifacts:
    paths:
      - coverage/
    expire_in: 30 days

build:
  stage: build
  image: docker:latest
  services:
    - docker:dind
  script:
    - docker login -u $CI_REGISTRY_USER -p $CI_REGISTRY_PASSWORD $CI_REGISTRY
    - docker build -t $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA .
    - docker push $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
  only:
    - main

deploy:
  stage: deploy
  image: alpine:latest
  before_script:
    - apk add --no-cache openssh-client
  script:
    - eval $(ssh-agent -s)
    - echo "$SSH_PRIVATE_KEY" | tr -d '\r' | ssh-add -
    - ssh -o StrictHostKeyChecking=no user@server "
        docker pull $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA &&
        docker stop app || true &&
        docker rm app || true &&
        docker run -d --name app -p 3000:3000 $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
      "
  only:
    - main
  environment:
    name: production
    url: https://myapp.com
```

### 4. Cloud Platforms

#### AWS (Amazon Web Services)

**Key Services:**
- **EC2** - Virtual servers
- **S3** - Object storage
- **RDS** - Managed databases (PostgreSQL, MySQL)
- **Lambda** - Serverless functions
- **API Gateway** - API management
- **CloudFront** - CDN
- **ECS/EKS** - Container orchestration
- **Route 53** - DNS
- **CloudWatch** - Monitoring
- **IAM** - Identity & Access Management

**Example: Deploy to AWS EC2**
```bash
# Launch EC2 instance
aws ec2 run-instances \
  --image-id ami-xxxxx \
  --instance-type t3.medium \
  --key-name my-key-pair \
  --security-groups my-sg

# Connect via SSH
ssh -i my-key.pem ec2-user@ec2-xx-xxx-xxx-xxx.compute.amazonaws.com

# Setup application
sudo yum update -y
sudo yum install -y docker
sudo service docker start
sudo docker pull myapp:latest
sudo docker run -d -p 80:3000 myapp:latest
```

#### Vercel (Best for Next.js)

```json
// vercel.json
{
  "version": 2,
  "builds": [
    {
      "src": "package.json",
      "use": "@vercel/next"
    }
  ],
  "env": {
    "DATABASE_URL": "@database-url",
    "API_KEY": "@api-key"
  },
  "routes": [
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    }
  ]
}
```

```bash
# Deploy
npm install -g vercel
vercel login
vercel --prod
```

#### Netlify (Frontend hosting)

```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/api/*"
  to = "https://api.mybackend.com/:splat"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-XSS-Protection = "1; mode=block"
```

#### Heroku (Platform as a Service)

```bash
# Procfile
web: node dist/index.js
worker: node worker.js

# Deploy
heroku login
heroku create myapp
git push heroku main
heroku ps:scale web=1

# Config vars
heroku config:set DATABASE_URL=postgresql://...
```

#### Railway (Modern PaaS)

```toml
# railway.toml
[build]
  builder = "NIXPACKS"

[deploy]
  startCommand = "npm start"
  restartPolicyType = "ON_FAILURE"
  restartPolicyMaxRetries = 10
```

### 5. Kubernetes (K8s)

```yaml
# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp
  labels:
    app: myapp
spec:
  replicas: 3
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      labels:
        app: myapp
    spec:
      containers:
      - name: myapp
        image: myapp:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: myapp-secrets
              key: database-url
        resources:
          limits:
            memory: "512Mi"
            cpu: "500m"
          requests:
            memory: "256Mi"
            cpu: "250m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5

---
# service.yaml
apiVersion: v1
kind: Service
metadata:
  name: myapp-service
spec:
  selector:
    app: myapp
  ports:
  - protocol: TCP
    port: 80
    targetPort: 3000
  type: LoadBalancer

---
# ingress.yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: myapp-ingress
  annotations:
    cert-manager.io/cluster-issuer: "letsencrypt-prod"
spec:
  tls:
  - hosts:
    - myapp.com
    secretName: myapp-tls
  rules:
  - host: myapp.com
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: myapp-service
            port:
              number: 80
```

**kubectl commands:**
```bash
# Apply configurations
kubectl apply -f deployment.yaml

# View resources
kubectl get pods
kubectl get services
kubectl get deployments

# Scale
kubectl scale deployment myapp --replicas=5

# Logs
kubectl logs -f pod-name

# Execute command in pod
kubectl exec -it pod-name -- sh

# Delete
kubectl delete deployment myapp
```

---

## 🏗️ System Design & Architecture

### 1. System Design Principles

#### SOLID Principles

```typescript
// S - Single Responsibility Principle
// Each class should have one job
class UserRepository {
  async findById(id: string) { }
  async save(user: User) { }
}

class UserService {
  constructor(private userRepo: UserRepository) {}
  async registerUser(data: CreateUserDto) { }
}

// O - Open/Closed Principle
// Open for extension, closed for modification
interface PaymentProcessor {
  processPayment(amount: number): Promise<void>;
}

class StripePayment implements PaymentProcessor {
  async processPayment(amount: number) { /* Stripe logic */ }
}

class PayPalPayment implements PaymentProcessor {
  async processPayment(amount: number) { /* PayPal logic */ }
}

// L - Liskov Substitution Principle
// Subtypes must be substitutable for their base types
class Bird {
  fly() { /* flying logic */ }
}

class Sparrow extends Bird {
  fly() { /* sparrow flying */ }
}

// I - Interface Segregation Principle
// Clients shouldn't depend on interfaces they don't use
interface Readable {
  read(): string;
}

interface Writable {
  write(data: string): void;
}

class File implements Readable, Writable {
  read() { return "data"; }
  write(data: string) { /* write */ }
}

// D - Dependency Inversion Principle
// Depend on abstractions, not concretions
interface Logger {
  log(message: string): void;
}

class ConsoleLogger implements Logger {
  log(message: string) {
    console.log(message);
  }
}

class UserService {
  constructor(private logger: Logger) {}
  
  async createUser(data: any) {
    this.logger.log('Creating user');
    // ...
  }
}
```

#### Design Patterns

**Creational:**
```typescript
// Singleton
class Database {
  private static instance: Database;
  
  private constructor() {}
  
  static getInstance() {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }
}

// Factory
interface Product {
  use(): void;
}

class ProductA implements Product {
  use() { console.log('Using A'); }
}

class ProductB implements Product {
  use() { console.log('Using B'); }
}

class ProductFactory {
  createProduct(type: string): Product {
    switch(type) {
      case 'A': return new ProductA();
      case 'B': return new ProductB();
      default: throw new Error('Unknown type');
    }
  }
}

// Builder
class QueryBuilder {
  private query: string = '';
  
  select(fields: string[]) {
    this.query += `SELECT ${fields.join(', ')} `;
    return this;
  }
  
  from(table: string) {
    this.query += `FROM ${table} `;
    return this;
  }
  
  where(condition: string) {
    this.query += `WHERE ${condition} `;
    return this;
  }
  
  build() {
    return this.query;
  }
}

const query = new QueryBuilder()
  .select(['id', 'name'])
  .from('users')
  .where('age > 18')
  .build();
```

**Structural:**
```typescript
// Adapter
interface OldAPI {
  oldMethod(): string;
}

interface NewAPI {
  newMethod(): string;
}

class Adapter implements NewAPI {
  constructor(private oldApi: OldAPI) {}
  
  newMethod(): string {
    return this.oldApi.oldMethod();
  }
}

// Decorator
interface Component {
  operation(): string;
}

class ConcreteComponent implements Component {
  operation(): string {
    return 'Base';
  }
}

class Decorator implements Component {
  constructor(protected component: Component) {}
  
  operation(): string {
    return this.component.operation();
  }
}

class ConcreteDecorator extends Decorator {
  operation(): string {
    return `Decorated(${super.operation()})`;
  }
}
```

**Behavioral:**
```typescript
// Observer (Pub/Sub)
interface Observer {
  update(data: any): void;
}

class Subject {
  private observers: Observer[] = [];
  
  subscribe(observer: Observer) {
    this.observers.push(observer);
  }
  
  unsubscribe(observer: Observer) {
    this.observers = this.observers.filter(o => o !== observer);
  }
  
  notify(data: any) {
    this.observers.forEach(o => o.update(data));
  }
}

// Strategy
interface PaymentStrategy {
  pay(amount: number): void;
}

class CreditCardPayment implements PaymentStrategy {
  pay(amount: number) {
    console.log(`Paid ${amount} with credit card`);
  }
}

class PayPalPayment implements PaymentStrategy {
  pay(amount: number) {
    console.log(`Paid ${amount} with PayPal`);
  }
}

class ShoppingCart {
  constructor(private paymentStrategy: PaymentStrategy) {}
  
  checkout(amount: number) {
    this.paymentStrategy.pay(amount);
  }
}
```

### 2. Architectural Patterns

#### Microservices

```
                    API Gateway
                        |
        +---------------+---------------+
        |               |               |
   User Service    Order Service   Payment Service
        |               |               |
   User DB         Order DB       Payment DB
```

**Service Communication:**
- REST APIs
- GraphQL
- gRPC
- Message queues (RabbitMQ, Kafka)
- Event-driven architecture

**Example Service:**
```typescript
// user-service/index.ts
import express from 'express';
import { PrismaClient } from '@prisma/client';

const app = express();
const prisma = new PrismaClient();

app.get('/users/:id', async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.params.id }
  });
  res.json(user);
});

app.listen(3001, () => console.log('User service on 3001'));
```

#### Monolithic vs Microservices

**Monolithic:**
- ✅ Simple to develop and deploy
- ✅ Easier to test
- ❌ Scaling limitations
- ❌ Single point of failure

**Microservices:**
- ✅ Independent scaling
- ✅ Technology flexibility
- ✅ Fault isolation
- ❌ Complex deployment
- ❌ Network latency
- ❌ Distributed system challenges

#### Event-Driven Architecture

```typescript
// Using RabbitMQ
import amqp from 'amqplib';

// Producer
async function publishEvent(queue: string, data: any) {
  const connection = await amqp.connect('amqp://localhost');
  const channel = await connection.createChannel();
  await channel.assertQueue(queue);
  channel.sendToQueue(queue, Buffer.from(JSON.stringify(data)));
}

// Consumer
async function consumeEvents(queue: string, handler: (data: any) => void) {
  const connection = await amqp.connect('amqp://localhost');
  const channel = await connection.createChannel();
  await channel.assertQueue(queue);
  
  channel.consume(queue, (msg) => {
    if (msg) {
      const data = JSON.parse(msg.content.toString());
      handler(data);
      channel.ack(msg);
    }
  });
}

// Usage
await publishEvent('user.created', { id: '123', name: 'John' });

await consumeEvents('user.created', (data) => {
  console.log('User created:', data);
  // Send welcome email, create user profile, etc.
});
```

### 3. Scalability Patterns

#### Horizontal vs Vertical Scaling

**Vertical (Scale Up):**
- Add more CPU/RAM to server
- Limited by hardware
- Single point of failure

**Horizontal (Scale Out):**
- Add more servers
- Infinite scalability
- Load balancing required

#### Load Balancing

```nginx
# Nginx load balancer
upstream backend {
    least_conn; # or round_robin, ip_hash
    server backend1.example.com weight=3;
    server backend2.example.com;
    server backend3.example.com;
    server backend4.example.com backup;
}

server {
    listen 80;
    location / {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### Caching Strategies

```typescript
// 1. Cache-Aside (Lazy Loading)
async function getUser(id: string) {
  // Try cache first
  let user = await redis.get(`user:${id}`);
  
  if (!user) {
    // Cache miss - fetch from DB
    user = await db.user.findUnique({ where: { id } });
    // Store in cache
    await redis.setex(`user:${id}`, 3600, JSON.stringify(user));
  }
  
  return user;
}

// 2. Write-Through Cache
async function updateUser(id: string, data: any) {
  // Update DB
  const user = await db.user.update({ where: { id }, data });
  // Update cache
  await redis.setex(`user:${id}`, 3600, JSON.stringify(user));
  return user;
}

// 3. Write-Behind (Write-Back) Cache
async function updateUserAsync(id: string, data: any) {
  // Update cache immediately
  await redis.setex(`user:${id}`, 3600, JSON.stringify(data));
  // Queue DB update for later
  await queue.add('user.update', { id, data });
}
```

#### Database Sharding

```typescript
// Horizontal partitioning
function getShardKey(userId: string): number {
  // Hash user ID to determine shard
  const hash = hashFunction(userId);
  return hash % NUM_SHARDS;
}

function getDatabase(userId: string) {
  const shard = getShardKey(userId);
  return databases[shard];
}

async function getUser(userId: string) {
  const db = getDatabase(userId);
  return db.user.findUnique({ where: { id: userId } });
}
```

---

## 🔒 Security Best Practices

### 1. OWASP Top 10

#### A01: Broken Access Control

```typescript
// ❌ BAD: No authorization check
app.delete('/users/:id', async (req, res) => {
  await db.user.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});

// ✅ GOOD: Check authorization
app.delete('/users/:id', authenticate, async (req, res) => {
  // Check if user can delete this resource
  if (req.user.role !== 'ADMIN' && req.user.id !== req.params.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }
  
  await db.user.delete({ where: { id: req.params.id } });
  res.json({ success: true });
});
```

#### A02: Cryptographic Failures

```typescript
// ✅ Encrypt sensitive data
import crypto from 'crypto';

function encrypt(text: string, key: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag();
  return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted;
}

function decrypt(encrypted: string, key: string): string {
  const parts = encrypted.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const authTag = Buffer.from(parts[1], 'hex');
  const encryptedText = parts[2];
  
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

// Store sensitive data encrypted
await db.user.create({
  data: {
    email: user.email,
    ssn: encrypt(user.ssn, process.env.ENCRYPTION_KEY!)
  }
});
```

#### A03: Injection

```typescript
// ❌ BAD: SQL injection vulnerability
app.get('/users', async (req, res) => {
  const name = req.query.name;
  const users = await db.$queryRaw(`SELECT * FROM users WHERE name = '${name}'`);
  res.json(users);
});

// ✅ GOOD: Parameterized query
app.get('/users', async (req, res) => {
  const name = req.query.name as string;
  const users = await db.$queryRaw`SELECT * FROM users WHERE name = ${name}`;
  res.json(users);
});

// ✅ BETTER: Use ORM
app.get('/users', async (req, res) => {
  const name = req.query.name as string;
  const users = await db.user.findMany({
    where: { name }
  });
  res.json(users);
});

// NoSQL injection prevention
// ❌ BAD
db.collection('users').find({ username: req.body.username });

// ✅ GOOD: Validate input
const { username } = sanitize(req.body);
db.collection('users').find({ username: String(username) });
```

#### A04: Insecure Design

```typescript
// ✅ Implement rate limiting
import rateLimit from 'express-rate-limit';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 attempts
  message: 'Too many login attempts, please try again later'
});

app.post('/login', loginLimiter, async (req, res) => {
  // Login logic
});

// ✅ Implement account lockout
async function login(email: string, password: string) {
  const user = await db.user.findUnique({ where: { email } });
  
  if (!user) {
    return { error: 'Invalid credentials' };
  }
  
  // Check if account is locked
  if (user.lockedUntil && user.lockedUntil > new Date()) {
    return { error: 'Account is temporarily locked' };
  }
  
  const valid = await bcrypt.compare(password, user.password);
  
  if (!valid) {
    // Increment failed attempts
    const failedAttempts = user.failedLoginAttempts + 1;
    const lockedUntil = failedAttempts >= 5 
      ? new Date(Date.now() + 15 * 60 * 1000) // Lock for 15 minutes
      : null;
    
    await db.user.update({
      where: { id: user.id },
      data: { failedLoginAttempts: failedAttempts, lockedUntil }
    });
    
    return { error: 'Invalid credentials' };
  }
  
  // Reset failed attempts on successful login
  await db.user.update({
    where: { id: user.id },
    data: { failedLoginAttempts: 0, lockedUntil: null }
  });
  
  return { success: true, token: generateToken(user) };
}
```

#### A05: Security Misconfiguration

```typescript
// ✅ Security headers
import helmet from 'helmet';

app.use(helmet());

// Custom security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.setHeader('Content-Security-Policy', "default-src 'self'");
  next();
});

// ✅ CORS configuration
import cors from 'cors';

const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://myapp.com']
    : ['http://localhost:3000'],
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

// ✅ Hide sensitive info
app.disable('x-powered-by');

// ✅ Environment-specific config
if (process.env.NODE_ENV === 'production') {
  // Disable debug logs
  // Enable monitoring
  // Strict error handling
}
```

#### A06: Vulnerable and Outdated Components

```bash
# Regularly update dependencies
npm audit
npm audit fix

# Use tools to check vulnerabilities
npm install -g snyk
snyk test

# Dependabot (GitHub)
# Renovate (automated dependency updates)
```

#### A07: Identification and Authentication Failures

```typescript
// ✅ Strong password policy
import zxcvbn from 'zxcvbn';

function validatePassword(password: string) {
  const result = zxcvbn(password);
  
  if (result.score < 3) {
    throw new Error('Password is too weak');
  }
  
  if (password.length < 12) {
    throw new Error('Password must be at least 12 characters');
  }
  
  // Additional checks
  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*]/.test(password);
  
  if (!hasUpperCase || !hasLowerCase || !hasNumbers || !hasSpecialChar) {
    throw new Error('Password must contain uppercase, lowercase, numbers, and special characters');
  }
}

// ✅ Multi-factor authentication
async function enable2FA(userId: string) {
  const secret = speakeasy.generateSecret();
  
  await db.user.update({
    where: { id: userId },
    data: { twoFactorSecret: secret.base32 }
  });
  
  // Return QR code for user to scan
  return {
    secret: secret.base32,
    qrCode: await QRCode.toDataURL(secret.otpauth_url)
  };
}

async function verify2FA(userId: string, token: string) {
  const user = await db.user.findUnique({ where: { id: userId } });
  
  return speakeasy.totp.verify({
    secret: user.twoFactorSecret,
    encoding: 'base32',
    token: token
  });
}
```

#### A08: Software and Data Integrity Failures

```typescript
// ✅ Verify file uploads
import fileType from 'file-type';

async function validateUpload(file: Buffer) {
  const type = await fileType.fromBuffer(file);
  
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  
  if (!type || !allowedTypes.includes(type.mime)) {
    throw new Error('Invalid file type');
  }
  
  // Check file size
  if (file.length > 5 * 1024 * 1024) { // 5MB
    throw new Error('File too large');
  }
  
  return true;
}

// ✅ Verify package integrity
// package-lock.json ensures exact versions
// Use npm ci instead of npm install in CI/CD
```

#### A09: Security Logging and Monitoring Failures

```typescript
// ✅ Comprehensive logging
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// Log security events
app.post('/login', async (req, res) => {
  const { email, password } = req.body;
  
  logger.info('Login attempt', {
    email,
    ip: req.ip,
    userAgent: req.headers['user-agent'],
    timestamp: new Date().toISOString()
  });
  
  const result = await login(email, password);
  
  if (result.error) {
    logger.warn('Failed login', {
      email,
      ip: req.ip,
      reason: result.error
    });
  } else {
    logger.info('Successful login', {
      email,
      ip: req.ip
    });
  }
  
  res.json(result);
});

// Monitor for suspicious activity
// - Multiple failed login attempts
// - Access to unauthorized resources
// - Unusual patterns
```

#### A10: Server-Side Request Forgery (SSRF)

```typescript
// ❌ BAD: User-controlled URL
app.get('/fetch', async (req, res) => {
  const url = req.query.url as string;
  const response = await fetch(url);
  res.send(await response.text());
});

// ✅ GOOD: Whitelist URLs
app.get('/fetch', async (req, res) => {
  const url = req.query.url as string;
  
  const allowedDomains = ['api.example.com', 'cdn.example.com'];
  const urlObj = new URL(url);
  
  if (!allowedDomains.includes(urlObj.hostname)) {
    return res.status(400).json({ error: 'Invalid URL' });
  }
  
  const response = await fetch(url);
  res.send(await response.text());
});
```

### 2. Additional Security Measures

#### Input Validation

```typescript
import { z } from 'zod';

// Schema validation
const userSchema = z.object({
  email: z.string().email(),
  name: z.string().min(2).max(100),
  age: z.number().int().min(18).max(120),
  role: z.enum(['USER', 'ADMIN'])
});

app.post('/users', async (req, res) => {
  try {
    const data = userSchema.parse(req.body);
    const user = await db.user.create({ data });
    res.json(user);
  } catch (error) {
    res.status(400).json({ error: error.errors });
  }
});

// Sanitize HTML input
import DOMPurify from 'isomorphic-dompurify';

const sanitizedHTML = DOMPurify.sanitize(userInput);
```

#### CSRF Protection

```typescript
import csrf from 'csurf';

const csrfProtection = csrf({ cookie: true });

app.get('/form', csrfProtection, (req, res) => {
  res.render('form', { csrfToken: req.csrfToken() });
});

app.post('/submit', csrfProtection, (req, res) => {
  // Process form
});
```

#### Content Security Policy

```typescript
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
    scriptSrc: ["'self'"],
    imgSrc: ["'self'", "data:", "https:"],
    fontSrc: ["'self'", "https://fonts.gstatic.com"],
    connectSrc: ["'self'", "https://api.myapp.com"],
    frameSrc: ["'none'"],
    objectSrc: ["'none'"]
  }
}));
```

---

## ✅ Testing & Quality Assurance

### 1. Testing Pyramid

```
        /\
       /  \     E2E Tests (UI, Integration)
      /____\
     /      \   Integration Tests
    /________\
   /          \ Unit Tests
  /__________  \
```

### 2. Unit Testing

```typescript
// Jest + Testing Library
import { render, screen, fireEvent } from '@testing-library/react';
import { Counter } from './Counter';

describe('Counter', () => {
  test('renders initial count', () => {
    render(<Counter initialCount={0} />);
    expect(screen.getByText('Count: 0')).toBeInTheDocument();
  });
  
  test('increments count on button click', () => {
    render(<Counter initialCount={0} />);
    const button = screen.getByRole('button', { name: /increment/i });
    
    fireEvent.click(button);
    expect(screen.getByText('Count: 1')).toBeInTheDocument();
  });
  
  test('calls onCountChange callback', () => {
    const handleCountChange = jest.fn();
    render(<Counter initialCount={0} onCountChange={handleCountChange} />);
    
    const button = screen.getByRole('button', { name: /increment/i });
    fireEvent.click(button);
    
    expect(handleCountChange).toHaveBeenCalledWith(1);
  });
});

// Backend unit tests
describe('UserService', () => {
  let userService: UserService;
  let mockPrisma: jest.Mocked<PrismaClient>;
  
  beforeEach(() => {
    mockPrisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn()
      }
    } as any;
    
    userService = new UserService(mockPrisma);
  });
  
  test('creates user successfully', async () => {
    const userData = { email: 'test@example.com', name: 'Test User' };
    const expectedUser = { id: '123', ...userData };
    
    mockPrisma.user.create.mockResolvedValue(expectedUser as any);
    
    const result = await userService.createUser(userData);
    
    expect(result).toEqual(expectedUser);
    expect(mockPrisma.user.create).toHaveBeenCalledWith({
      data: userData
    });
  });
  
  test('throws error for duplicate email', async () => {
    const userData = { email: 'existing@example.com', name: 'Test' };
    
    mockPrisma.user.create.mockRejectedValue(
      new Error('Unique constraint failed')
    );
    
    await expect(userService.createUser(userData))
      .rejects
      .toThrow('Unique constraint failed');
  });
});
```

### 3. Integration Testing

```typescript
// API integration tests
import request from 'supertest';
import { app } from '../src/app';
import { prisma } from '../src/database';

describe('User API', () => {
  beforeAll(async () => {
    // Setup test database
    await prisma.$connect();
  });
  
  afterAll(async () => {
    await prisma.$disconnect();
  });
  
  beforeEach(async () => {
    // Clear database before each test
    await prisma.user.deleteMany();
  });
  
  describe('POST /api/users', () => {
    test('creates user successfully', async () => {
      const userData = {
        email: 'test@example.com',
        name: 'Test User',
        password: 'password123'
      };
      
      const response = await request(app)
        .post('/api/users')
        .send(userData)
        .expect(201);
      
      expect(response.body).toMatchObject({
        success: true,
        data: {
          email: userData.email,
          name: userData.name
        }
      });
      
      // Verify user was created in database
      const user = await prisma.user.findUnique({
        where: { email: userData.email }
      });
      expect(user).toBeTruthy();
    });
    
    test('returns 400 for invalid data', async () => {
      const response = await request(app)
        .post('/api/users')
        .send({ email: 'invalid' })
        .expect(400);
      
      expect(response.body.error).toBeDefined();
    });
  });
  
  describe('GET /api/users/:id', () => {
    test('returns user by id', async () => {
      // Create test user
      const user = await prisma.user.create({
        data: {
          email: 'test@example.com',
          name: 'Test User',
          password: 'hashed'
        }
      });
      
      const response = await request(app)
        .get(`/api/users/${user.id}`)
        .expect(200);
      
      expect(response.body.data).toMatchObject({
        id: user.id,
        email: user.email,
        name: user.name
      });
    });
    
    test('returns 404 for non-existent user', async () => {
      await request(app)
        .get('/api/users/non-existent-id')
        .expect(404);
    });
  });
});
```

### 4. End-to-End Testing

```typescript
// Cypress
describe('User Registration Flow', () => {
  beforeEach(() => {
    cy.visit('/register');
  });
  
  it('successfully registers a new user', () => {
    cy.get('input[name="email"]').type('newuser@example.com');
    cy.get('input[name="name"]').type('New User');
    cy.get('input[name="password"]').type('SecurePassword123!');
    cy.get('input[name="confirmPassword"]').type('SecurePassword123!');
    
    cy.get('button[type="submit"]').click();
    
    cy.url().should('include', '/dashboard');
    cy.contains('Welcome, New User');
  });
  
  it('shows error for duplicate email', () => {
    cy.get('input[name="email"]').type('existing@example.com');
    cy.get('input[name="name"]').type('Test User');
    cy.get('input[name="password"]').type('password123');
    cy.get('input[name="confirmPassword"]').type('password123');
    
    cy.get('button[type="submit"]').click();
    
    cy.contains('Email already exists');
  });
  
  it('validates password strength', () => {
    cy.get('input[name="password"]').type('weak');
    cy.contains('Password is too weak');
  });
});

// Playwright
import { test, expect } from '@playwright/test';

test('user can login and view dashboard', async ({ page }) => {
  await page.goto('/login');
  
  await page.fill('input[name="email"]', 'user@example.com');
  await page.fill('input[name="password"]', 'password123');
  await page.click('button[type="submit"]');
  
  await expect(page).toHaveURL('/dashboard');
  await expect(page.locator('h1')).toContainText('Dashboard');
});

test('handles network errors gracefully', async ({ page }) => {
  await page.route('**/api/users', route => route.abort());
  
  await page.goto('/users');
  await expect(page.locator('.error-message')).toContainText(
    'Failed to load users'
  );
});
```

### 5. Performance Testing

```typescript
// Load testing with Artillery
// artillery.yml
config:
  target: "http://localhost:3000"
  phases:
    - duration: 60
      arrivalRate: 10
      rampTo: 50
  
scenarios:
  - name: "User flow"
    flow:
      - get:
          url: "/"
      - post:
          url: "/api/login"
          json:
            email: "test@example.com"
            password: "password123"
      - get:
          url: "/api/users/me"
      - get:
          url: "/api/posts"

# Run: artillery run artillery.yml

// Lighthouse CI for frontend performance
{
  "ci": {
    "collect": {
      "url": ["http://localhost:3000"],
      "numberOfRuns": 3
    },
    "assert": {
      "assertions": {
        "categories:performance": ["error", { "minScore": 0.9 }],
        "first-contentful-paint": ["error", { "maxNumericValue": 2000 }],
        "interactive": ["error", { "maxNumericValue": 3500 }]
      }
    }
  }
}
```

---

## ⚡ Performance Optimization

### 1. Frontend Performance

```typescript
// Code splitting
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./Dashboard'));
const Profile = lazy(() => import('./Profile'));

function App() {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </Suspense>
  );
}

// Image optimization
import Image from 'next/image';

<Image
  src="/hero.jpg"
  alt="Hero"
  width={1200}
  height={600}
  priority
  placeholder="blur"
  blurDataURL="data:image/jpeg;base64,..."
/>

// Memoization
import { memo, useMemo, useCallback } from 'react';

const ExpensiveComponent = memo(({ data }) => {
  const processed = useMemo(() => {
    return expensiveOperation(data);
  }, [data]);
  
  const handleClick = useCallback(() => {
    // Handle click
  }, []);
  
  return <div onClick={handleClick}>{processed}</div>;
});

// Virtual scrolling for long lists
import { FixedSizeList } from 'react-window';

function VirtualList({ items }) {
  return (
    <FixedSizeList
      height={600}
      itemCount={items.length}
      itemSize={50}
      width="100%"
    >
      {({ index, style }) => (
        <div style={style}>{items[index].name}</div>
      )}
    </FixedSizeList>
  );
}

// Debouncing and throttling
import { debounce } from 'lodash';

const searchUsers = debounce(async (query) => {
  const results = await fetch(`/api/search?q=${query}`);
  setResults(results);
}, 300);

// Service Worker for caching
// sw.js
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
```

### 2. Backend Performance

```typescript
// Database query optimization
// ❌ N+1 query problem
const users = await db.user.findMany();
for (const user of users) {
  user.posts = await db.post.findMany({ where: { authorId: user.id } });
}

// ✅ Solution: Use includes/joins
const users = await db.user.findMany({
  include: {
    posts: true
  }
});

// Connection pooling
import { Pool } from 'pg';

const pool = new Pool({
  host: 'localhost',
  database: 'mydb',
  max: 20, // Max connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000
});

// Caching strategies
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 600 }); // 10 minutes

async function getUser(id: string) {
  // Check cache
  const cached = cache.get(`user:${id}`);
  if (cached) return cached;
  
  // Fetch from database
  const user = await db.user.findUnique({ where: { id } });
  
  // Store in cache
  cache.set(`user:${id}`, user);
  
  return user;
}

// Database indexing
// Add indexes for frequently queried fields
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_posts_author_published ON posts(author_id, published_at);
CREATE INDEX idx_orders_status_created ON orders(status, created_at DESC);

// Pagination
async function getPaginatedUsers(page: number = 1, limit: number = 20) {
  const skip = (page - 1) * limit;
  
  const [users, total] = await Promise.all([
    db.user.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' }
    }),
    db.user.count()
  ]);
  
  return {
    data: users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  };
}

// Background jobs
import Bull from 'bull';

const emailQueue = new Bull('email', {
  redis: { host: 'localhost', port: 6379 }
});

// Add job
await emailQueue.add({
  to: 'user@example.com',
  subject: 'Welcome!',
  body: 'Welcome to our app!'
});

// Process jobs
emailQueue.process(async (job) => {
  await sendEmail(job.data);
});

// Compression
import compression from 'compression';

app.use(compression());

// Response streaming
app.get('/large-data', (req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  
  const stream = db.user.findMany().stream();
  stream.pipe(res);
});
```

---

## 🛠️ Modern Development Practices

### 1. Version Control Best Practices

```bash
# Commit message format (Conventional Commits)
<type>(<scope>): <subject>

feat(auth): add JWT authentication
fix(api): resolve memory leak in user service
docs(readme): update installation instructions
style(ui): format button components
refactor(db): optimize query performance
test(auth): add unit tests for login
chore(deps): update dependencies

# Example workflow
git checkout -b feature/user-auth
# ... make changes ...
git add .
git commit -m "feat(auth): implement user authentication"
git push origin feature/user-auth
# Create Pull Request

# After PR approval
git checkout main
git pull origin main
git branch -d feature/user-auth
```

### 2. Code Quality Tools

```json
// .eslintrc.json
{
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended",
    "plugin:react/recommended",
    "plugin:react-hooks/recommended",
    "prettier"
  ],
  "rules": {
    "no-console": "warn",
    "@typescript-eslint/no-explicit-any": "error",
    "react/prop-types": "off"
  }
}

// .prettierrc
{
  "semi": true,
  "singleQuote": true,
  "tabWidth": 2,
  "trailingComma": "es5",
  "printWidth": 80
}

// Pre-commit hooks (Husky)
// .husky/pre-commit
#!/bin/sh
. "$(dirname "$0")/_/husky.sh"

npm run lint
npm run test
npm run type-check
```

### 3. Documentation

```typescript
/**
 * Creates a new user account
 * 
 * @param data - User registration data
 * @param data.email - User's email address
 * @param data.name - User's full name
 * @param data.password - User's password (will be hashed)
 * @returns Promise resolving to the created user
 * @throws {ValidationError} If input data is invalid
 * @throws {DuplicateError} If email already exists
 * 
 * @example
 * const user = await createUser({
 *   email: 'john@example.com',
 *   name: 'John Doe',
 *   password: 'SecurePassword123!'
 * });
 */
async function createUser(data: CreateUserDto): Promise<User> {
  // Implementation
}

// JSDoc types
/**
 * @typedef {Object} User
 * @property {string} id - User ID
 * @property {string} email - User email
 * @property {string} name - User name
 * @property {Date} createdAt - Creation timestamp
 */

// Swagger/OpenAPI documentation
/**
 * @swagger
 * /users:
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - name
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               name:
 *                 type: string
 *               password:
 *                 type: string
 *                 minLength: 8
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Invalid input
 */
```

### 4. Monitoring & Logging

```typescript
// Application monitoring (Sentry)
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 1.0
});

app.use(Sentry.Handlers.requestHandler());
app.use(Sentry.Handlers.errorHandler());

// Structured logging (Winston)
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

// APM (Application Performance Monitoring)
import newrelic from 'newrelic';

// Automatically tracks:
// - Response times
// - Error rates
// - Database queries
// - External API calls

// Health checks
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

app.get('/ready', async (req, res) => {
  try {
    // Check database connection
    await db.$queryRaw`SELECT 1`;
    
    // Check Redis connection
    await redis.ping();
    
    res.json({ status: 'ready' });
  } catch (error) {
    res.status(503).json({ status: 'not ready', error: error.message });
  }
});
```

---

## 🎯 Soft Skills & Career Development

### 1. Communication Skills

- **Clear documentation**
- **Effective code reviews**
- **Technical writing** (blog posts, tutorials)
- **Presenting technical concepts** to non-technical stakeholders
- **Active listening** in team meetings
- **Asking the right questions**

### 2. Problem-Solving Approach

1. **Understand the problem**
2. **Break it down** into smaller parts
3. **Research** similar solutions
4. **Plan** your approach
5. **Implement** incrementally
6. **Test** thoroughly
7. **Refactor** and optimize
8. **Document** your solution

### 3. Time Management

- **Prioritize tasks** (Eisenhower Matrix)
- **Use Pomodoro Technique** (25 min focus, 5 min break)
- **Avoid multitasking**
- **Set realistic deadlines**
- **Track your time** (Toggl, RescueTime)

### 4. Continuous Learning

- **Read documentation** (official docs are your best friend)
- **Follow industry blogs** (Dev.to, Medium, HashNode)
- **Watch conferences** (YouTube: React Conf, Node Congress, etc.)
- **Build side projects**
- **Contribute to open source**
- **Join communities** (Discord, Slack, Reddit)
- **Take online courses** (Frontend Masters, Udemy, Coursera)

### 5. Career Growth

**Junior → Mid-Level:**
- Master one framework deeply
- Understand design patterns
- Write clean, maintainable code
- Participate in code reviews
- Take ownership of features

**Mid-Level → Senior:**
- System design knowledge
- Mentoring junior developers
- Architecture decisions
- Performance optimization
- Cross-team collaboration

**Senior → Lead:**
- Technical leadership
- Project planning
- Stakeholder management
- Team building
- Strategic thinking

---

## 🚀 Real-World Project Portfolio

### Must-Have Projects

#### 1. Full-Stack E-Commerce Platform
**Tech Stack:** Next.js, Node.js, PostgreSQL, Stripe, AWS S3

**Features:**
- User authentication (JWT + OAuth)
- Product catalog with search & filters
- Shopping cart & checkout
- Payment integration (Stripe)
- Order tracking
- Admin dashboard
- Email notifications
- Image uploads (S3)
- Responsive design

#### 2. Real-Time Chat Application
**Tech Stack:** React, Socket.io, Node.js, MongoDB, Redis

**Features:**
- Real-time messaging
- Private & group chats
- Online status indicators
- Message history
- File sharing
- Typing indicators
- Read receipts
- Push notifications

#### 3. Social Media Platform
**Tech Stack:** Next.js, GraphQL, Prisma, PostgreSQL

**Features:**
- User profiles
- Posts (text, images, videos)
- Comments & likes
- Follow system
- Feed algorithm
- Notifications
- Direct messaging
- Story/status updates

#### 4. Project Management Tool
**Tech Stack:** Vue.js, NestJS, PostgreSQL, Docker

**Features:**
- Kanban boards
- Task assignments
- Due dates & reminders
- File attachments
- Comments & discussions
- Time tracking
- Reports & analytics
- Team collaboration

#### 5. Video Streaming Platform
**Tech Stack:** React, Node.js, FFmpeg, AWS S3/CloudFront

**Features:**
- Video upload & transcoding
- Streaming (HLS/DASH)
- Playlists
- Comments & likes
- Subscriptions
- Watch history
- Recommendations
- Live streaming

---

## 📚 Essential Resources

### Documentation
- MDN Web Docs (https://developer.mozilla.org)
- Node.js Docs (https://nodejs.org/docs)
- React Docs (https://react.dev)
- Next.js Docs (https://nextjs.org/docs)
- TypeScript Handbook (https://www.typescriptlang.org/docs)

### Books
- "Clean Code" by Robert C. Martin
- "Design Patterns" by Gang of Four
- "You Don't Know JS" by Kyle Simpson
- "Designing Data-Intensive Applications" by Martin Kleppmann
- "The Pragmatic Programmer" by Hunt & Thomas

### Online Platforms
- Frontend Masters
- Udemy
- Coursera
- freeCodeCamp
- LeetCode / HackerRank (algorithms)
- GitHub (open source)

### YouTube Channels
- Fireship
- Traversy Media
- Web Dev Simplified
- The Net Ninja
- Academind

### Podcasts
- Syntax.fm
- JavaScript Jabber
- Full Stack Radio
- Shop Talk Show

---

## ✅ 2026 Skills Checklist

### Frontend
- [ ] HTML5 & Semantic markup
- [ ] CSS3 (Flexbox, Grid, Animations)
- [ ] JavaScript (ES6+)
- [ ] TypeScript
- [ ] React.js + Hooks
- [ ] Next.js (App Router)
- [ ] State management (Redux/Zustand)
- [ ] Tailwind CSS or CSS-in-JS
- [ ] React Query / SWR
- [ ] Testing (Jest, RTL, Cypress)
- [ ] Performance optimization
- [ ] Accessibility (WCAG)

### Backend
- [ ] Node.js & Express/NestJS
- [ ] RESTful API design
- [ ] GraphQL
- [ ] Authentication (JWT, OAuth)
- [ ] Database design (SQL & NoSQL)
- [ ] PostgreSQL/MySQL
- [ ] MongoDB
- [ ] Redis (caching)
- [ ] Prisma/TypeORM
- [ ] API documentation (Swagger)
- [ ] WebSockets
- [ ] Message queues (RabbitMQ/Kafka)

### DevOps
- [ ] Git & GitHub/GitLab
- [ ] Docker
- [ ] Docker Compose
- [ ] CI/CD (GitHub Actions/GitLab CI)
- [ ] AWS/Vercel/Netlify
- [ ] Nginx
- [ ] Linux basics
- [ ] Kubernetes (optional but valuable)
- [ ] Monitoring (Sentry, New Relic)
- [ ] Logging (Winston, Morgan)

### Database
- [ ] SQL queries (joins, indexes, transactions)
- [ ] Database optimization
- [ ] Schema design
- [ ] Migrations
- [ ] Replication & sharding
- [ ] NoSQL patterns
- [ ] Database security

### Security
- [ ] OWASP Top 10
- [ ] Input validation
- [ ] SQL/NoSQL injection prevention
- [ ] XSS prevention
- [ ] CSRF protection
- [ ] Rate limiting
- [ ] HTTPS/SSL
- [ ] Secure authentication

### System Design
- [ ] Scalability patterns
- [ ] Microservices architecture
- [ ] Load balancing
- [ ] Caching strategies
- [ ] CAP theorem
- [ ] Design patterns
- [ ] API design
- [ ] Database design

### Soft Skills
- [ ] Code documentation
- [ ] Git workflow
- [ ] Code review skills
- [ ] Technical writing
- [ ] Problem-solving
- [ ] Communication
- [ ] Time management
- [ ] Team collaboration

---

## 🎯 Final Tips

### 1. Focus on Fundamentals
Master JavaScript, HTML, CSS, and HTTP before jumping to frameworks.

### 2. Build Real Projects
Learn by doing. Build projects that solve real problems.

### 3. Read Other People's Code
Study popular open-source projects on GitHub.

### 4. Practice Every Day
Consistency beats intensity. Code a little every day.

### 5. Join Communities
Connect with other developers. Ask questions, help others.

### 6. Stay Updated
Technology changes fast. Follow industry trends.

### 7. Don't Get Overwhelmed
You don't need to know everything. Focus on one thing at a time.

### 8. Quality Over Quantity
It's better to master one framework than to be mediocre at five.

### 9. Document Your Learning
Write blog posts, create tutorials, build a portfolio.

### 10. Never Stop Learning
The best developers are perpetual students.

---

## 🌟 Conclusion

Becoming a world-class fullstack developer takes time, dedication, and continuous learning. This guide provides a comprehensive roadmap, but remember:

**"The only way to learn is by doing."**

Start building, make mistakes, learn from them, and keep improving. The tech industry rewards those who can:
- Solve real problems
- Write clean, maintainable code
- Communicate effectively
- Keep learning and adapting

You've got this! 🚀

---

**Last Updated:** November 2026  
**Version:** 1.0.0  
**Author:** Comprehensive Fullstack Development Guide

---

*This guide is a living document. Bookmark it, share it, and revisit it regularly as you progress in your development journey.*
