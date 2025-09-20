# Categories and Services API Documentation

This API provides full CRUD operations for managing categories and their associated services with pricing options. The API includes JWT-based authentication for protected routes.

## Base URL
All endpoints are prefixed with the base URL of your application.

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

To get a token, first register and then login using the user endpoints.

### Route Protection:
- 🔓 **Public** - No authentication required
- 🔒 **Protected** - Requires valid JWT token
- 🔍 **Optional Auth** - Works with or without token

## User Authentication API

### 1. Register User
**Endpoint:** `POST /user/register` 🔓
**Description:** Create a new user account

**Request Body:**
```json
{
  "email": "user@example.com",
  "username": "username",
  "password": "password123"
}
```

### 2. Login User
**Endpoint:** `POST /user/login` 🔓
**Description:** Authenticate user and receive JWT token

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "status": true,
  "message": "Login successful",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "username": "username"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 3. Get User Profile
**Endpoint:** `GET /user/profile` 🔒
**Description:** Get current user's profile information

### 4. Update User Profile
**Endpoint:** `PUT /user/profile` 🔒
**Description:** Update current user's profile

**Request Body:**
```json
{
  "email": "newemail@example.com",
  "username": "newusername",
  "currentPassword": "oldpassword",
  "newPassword": "newpassword"
}
```

## Categories API

### 1. Create Category
**Endpoint:** `POST /categories` 🔒
**Description:** Create a new category (requires authentication)

**Request Body:**
```json
{
  "name": "Category Name"
}
```

**Response (201):**
```json
{
  "message": "Category created successfully",
  "category": {
    "id": 1,
    "name": "Category Name"
  }
}
```

**Error Responses:**
- `400`: Name is required
- `409`: Category already exists
- `500`: Internal server error

### 2. Get All Categories
**Endpoint:** `GET /categories` 🔍
**Description:** Retrieve all categories with their services and pricing (public access)

**Response (200):**
```json
{
  "message": "Categories retrieved successfully",
  "data": [
    {
      "id": 1,
      "name": "Category Name",
      "services": [
        {
          "id": 1,
          "type": "Service Type",
          "category_id": 1,
          "price": [
            {
              "id": 1,
              "duration": 30,
              "type": "minutes",
              "price": 100,
              "service_id": 1
            }
          ]
        }
      ]
    }
  ]
}
```

### 3. Update Category
**Endpoint:** `PUT /categories/:categoryId` 🔒
**Description:** Update a category's name (requires authentication)

**Request Body:**
```json
{
  "name": "Updated Category Name"
}
```

**Response (200):**
```json
{
  "message": "Category updated successfully",
  "category": {
    "id": 1,
    "name": "Updated Category Name",
    "services": []
  }
}
```

**Error Responses:**
- `400`: Name is required
- `404`: Category not found
- `409`: Category name already exists
- `500`: Failed to update category

### 4. Delete Category
**Endpoint:** `DELETE /categories/:categoryId` 🔒
**Description:** Delete a category (only if it has no services, requires authentication)

**Response (200):**
```json
{
  "message": "Category deleted successfully"
}
```

**Error Responses:**
- `400`: Cannot delete category with existing services
- `404`: Category not found
- `500`: Failed to delete category

## Services API

### 1. Create Service
**Endpoint:** `POST /category/:categoryId/service` 🔒
**Description:** Add a new service to a category (requires authentication)

**Request Body:**
```json
{
  "type": "Service Type",
  "price": [
    {
      "duration": 30,
      "type": "minutes",
      "price": 100
    },
    {
      "duration": 60,
      "type": "minutes",
      "price": 180
    }
  ]
}
```

**Note:** The `price` array is optional. You can create a service without initial prices and add them later using the price management endpoints.

**Response (201):**
```json
{
  "message": "Service created successfully",
  "service": {
    "id": 1,
    "type": "Service Type",
    "category_id": 1,
    "category": {
      "id": 1,
      "name": "Category Name"
    },
    "price": [
      {
        "id": 1,
        "duration": 30,
        "type": "minutes",
        "price": 100,
        "service_id": 1
      }
    ]
  },
  "note": "Service created with initial price options"
}
```

### 2. Get Services by Category
**Endpoint:** `GET /category/:categoryId/services` 🔍
**Description:** Retrieve all services for a specific category (public access)

### 3. Update Service
**Endpoint:** `PUT /category/:categoryId/service/:serviceId` 🔒
**Description:** Update service type (requires authentication)

**Request Body:**
```json
{
  "type": "Updated Service Type"
}
```

**Note:** This endpoint only updates the service type. Use the dedicated price management endpoints to modify pricing options.

### 4. Delete Service
**Endpoint:** `DELETE /category/:categoryId/service/:serviceId` 🔒
**Description:** Remove a service from a category (requires authentication)

## Service Price Management API

The API now includes comprehensive price management endpoints for granular control over service pricing.

### 1. Get All Price Options
**Endpoint:** `GET /category/:categoryId/service/:serviceId/prices` 🔍
**Description:** Get all pricing options for a service

### 2. Get Specific Price Option
**Endpoint:** `GET /category/:categoryId/service/:serviceId/price/:priceId` 🔍
**Description:** Get a specific pricing option

### 3. Create Price Option
**Endpoint:** `POST /category/:categoryId/service/:serviceId/price` 🔒
**Description:** Add a new pricing option to a service

**Request Body:**
```json
{
  "duration": 45,
  "type": "minutes",
  "price": 65
}
```

### 4. Update Price Option
**Endpoint:** `PUT /category/:categoryId/service/:serviceId/price/:priceId` 🔒
**Description:** Update an existing pricing option

### 5. Delete Price Option
**Endpoint:** `DELETE /category/:categoryId/service/:serviceId/price/:priceId` 🔒
**Description:** Remove a pricing option (cannot delete the last price option)

### 6. Bulk Update Price Options
**Endpoint:** `PUT /category/:categoryId/service/:serviceId/prices` 🔒
**Description:** Replace all pricing options for a service

**Request Body:**
```json
{
  "prices": [
    {"duration": 30, "type": "minutes", "price": 50},
    {"duration": 60, "type": "minutes", "price": 80},
    {"duration": 90, "type": "minutes", "price": 110}
  ]
}
```

**For detailed price management documentation, see [PRICE_MANAGEMENT_API.md](./PRICE_MANAGEMENT_API.md)**

## Data Models

### Category Schema
```json
{
  "id": "number (auto-increment)",
  "name": "string (unique)"
}
```

### Service Schema
```json
{
  "id": "number (auto-increment)",
  "type": "string",
  "category_id": "number (foreign key)"
}
```

### Service Price Schema
```json
{
  "id": "number (auto-increment)",
  "service_id": "number (foreign key)",
  "duration": "number",
  "type": "string",
  "price": "number"
}
```

## Features

- ✅ Full CRUD operations for categories
- ✅ Full CRUD operations for services
- ✅ Multiple pricing options per service
- ✅ Cascading delete (deleting service removes all its prices)
- ✅ Protection against deleting categories with services
- ✅ Proper validation and error handling
- ✅ Relational data structure with Prisma ORM
- ✅ TypeScript support for type safety

## Usage Examples

### Creating a Category with Service
1. Create category: `POST /categories` with `{"name": "Spa Services"}`
2. Add service: `POST /category/1/service` with service and pricing data
3. View all: `GET /categories` to see categories with services

### Updating Service Pricing
Use `PUT /category/:categoryId/service/:serviceId` to completely replace the pricing options for a service. All existing prices are removed and replaced with the new ones provided in the request.