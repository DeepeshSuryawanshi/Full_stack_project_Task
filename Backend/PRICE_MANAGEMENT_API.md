# Service Price Management API Documentation

This document describes the comprehensive price management system for services. The API allows granular control over pricing options for each service.

## Overview

The price management system provides:
- Individual price option CRUD operations
- Bulk price updates for services
- Validation and duplicate prevention
- Hierarchical route structure
- Authentication protection for management operations

## Route Structure

All price management endpoints follow the pattern:
```
/category/:categoryId/service/:serviceId/price[s][/:priceId]
```

## Authentication

- 🔍 **Public Routes** - Price viewing (GET operations)
- 🔒 **Protected Routes** - Price management (POST, PUT, DELETE operations)

Include JWT token for protected routes:
```
Authorization: Bearer <your_jwt_token>
```

## API Endpoints

### 1. Get All Price Options for a Service
**Endpoint:** `GET /category/:categoryId/service/:serviceId/prices` 🔍
**Description:** Retrieve all pricing options for a specific service

**Parameters:**
- `categoryId` - Category ID (number)
- `serviceId` - Service ID (number)

**Response (200):**
```json
{
  "message": "Price options retrieved successfully",
  "data": [
    {
      "id": 1,
      "service_id": 1,
      "duration": 30,
      "type": "minutes",
      "price": 50,
      "service": {
        "id": 1,
        "type": "Hair Cut",
        "category_id": 1,
        "category": {
          "id": 1,
          "name": "Hair Services"
        }
      }
    },
    {
      "id": 2,
      "service_id": 1,
      "duration": 60,
      "type": "minutes",
      "price": 80,
      "service": {
        "id": 1,
        "type": "Hair Cut",
        "category_id": 1,
        "category": {
          "id": 1,
          "name": "Hair Services"
        }
      }
    }
  ]
}
```

**Error Responses:**
- `404` - Category or service not found

### 2. Get Specific Price Option
**Endpoint:** `GET /category/:categoryId/service/:serviceId/price/:priceId` 🔍
**Description:** Retrieve a specific pricing option

**Parameters:**
- `categoryId` - Category ID (number)
- `serviceId` - Service ID (number)
- `priceId` - Price option ID (number)

**Response (200):**
```json
{
  "message": "Price option retrieved successfully",
  "data": {
    "id": 1,
    "service_id": 1,
    "duration": 30,
    "type": "minutes",
    "price": 50,
    "service": {
      "id": 1,
      "type": "Hair Cut",
      "category_id": 1,
      "category": {
        "id": 1,
        "name": "Hair Services"
      }
    }
  }
}
```

**Error Responses:**
- `404` - Category, service, or price option not found

### 3. Create New Price Option
**Endpoint:** `POST /category/:categoryId/service/:serviceId/price` 🔒
**Description:** Add a new pricing option to a service

**Parameters:**
- `categoryId` - Category ID (number)
- `serviceId` - Service ID (number)

**Request Body:**
```json
{
  "duration": 45,
  "type": "minutes",
  "price": 65
}
```

**Validation Rules:**
- `duration` - Must be a positive number
- `type` - Required string (e.g., "minutes", "hours", "session")
- `price` - Must be a positive number
- Duplicate duration + type combinations are not allowed for the same service

**Response (201):**
```json
{
  "message": "Price option created successfully",
  "price": {
    "id": 3,
    "service_id": 1,
    "duration": 45,
    "type": "minutes",
    "price": 65,
    "service": {
      "id": 1,
      "type": "Hair Cut",
      "category_id": 1,
      "category": {
        "id": 1,
        "name": "Hair Services"
      }
    }
  }
}
```

**Error Responses:**
- `400` - Validation errors (missing fields, invalid data types, non-positive values)
- `404` - Category or service not found
- `409` - Price option with same duration and type already exists

### 4. Update Price Option
**Endpoint:** `PUT /category/:categoryId/service/:serviceId/price/:priceId` 🔒
**Description:** Update an existing pricing option

**Parameters:**
- `categoryId` - Category ID (number)
- `serviceId` - Service ID (number)
- `priceId` - Price option ID (number)

**Request Body:**
```json
{
  "duration": 45,
  "type": "minutes",
  "price": 70
}
```

**Response (200):**
```json
{
  "message": "Price option updated successfully",
  "price": {
    "id": 1,
    "service_id": 1,
    "duration": 45,
    "type": "minutes",
    "price": 70,
    "service": {
      "id": 1,
      "type": "Hair Cut",
      "category_id": 1,
      "category": {
        "id": 1,
        "name": "Hair Services"
      }
    }
  }
}
```

**Error Responses:**
- `400` - Validation errors
- `404` - Category, service, or price option not found
- `409` - Another price option with same duration and type already exists

### 5. Delete Price Option
**Endpoint:** `DELETE /category/:categoryId/service/:serviceId/price/:priceId` 🔒
**Description:** Remove a pricing option from a service

**Parameters:**
- `categoryId` - Category ID (number)
- `serviceId` - Service ID (number)
- `priceId` - Price option ID (number)

**Response (200):**
```json
{
  "message": "Price option deleted successfully"
}
```

**Error Responses:**
- `400` - Cannot delete the last price option (services must have at least one price)
- `404` - Category, service, or price option not found

### 6. Bulk Update Price Options
**Endpoint:** `PUT /category/:categoryId/service/:serviceId/prices` 🔒
**Description:** Replace all pricing options for a service

**Parameters:**
- `categoryId` - Category ID (number)
- `serviceId` - Service ID (number)

**Request Body:**
```json
{
  "prices": [
    {
      "duration": 30,
      "type": "minutes",
      "price": 50
    },
    {
      "duration": 60,
      "type": "minutes",
      "price": 80
    },
    {
      "duration": 90,
      "type": "minutes",
      "price": 110
    }
  ]
}
```

**Response (200):**
```json
{
  "message": "Price options updated successfully",
  "prices": [
    {
      "id": 4,
      "service_id": 1,
      "duration": 30,
      "type": "minutes",
      "price": 50,
      "service": {
        "id": 1,
        "type": "Hair Cut",
        "category_id": 1,
        "category": {
          "id": 1,
          "name": "Hair Services"
        }
      }
    },
    {
      "id": 5,
      "service_id": 1,
      "duration": 60,
      "type": "minutes",
      "price": 80,
      "service": {
        "id": 1,
        "type": "Hair Cut",
        "category_id": 1,
        "category": {
          "id": 1,
          "name": "Hair Services"
        }
      }
    },
    {
      "id": 6,
      "service_id": 1,
      "duration": 90,
      "type": "minutes",
      "price": 110,
      "service": {
        "id": 1,
        "type": "Hair Cut",
        "category_id": 1,
        "category": {
          "id": 1,
          "name": "Hair Services"
        }
      }
    }
  ]
}
```

**Error Responses:**
- `400` - Validation errors (empty array, invalid price options)
- `404` - Category or service not found

## Data Model

### Service Price Schema
```typescript
{
  id: number;              // Auto-increment primary key
  service_id: number;      // Foreign key to service
  duration: number;        // Duration value (positive number)
  type: string;           // Duration type (e.g., "minutes", "hours", "session")
  price: number;          // Price amount (positive number)
}
```

## Validation Rules

### Price Option Validation
- **Duration**: Must be a positive number
- **Type**: Required non-empty string
- **Price**: Must be a positive number
- **Uniqueness**: No duplicate duration + type combinations per service
- **Minimum Requirement**: Each service must have at least one price option

### Business Rules
- Cannot delete the last price option from a service
- Duplicate duration + type combinations are prevented
- All prices must be positive numbers
- All durations must be positive numbers

## Usage Examples

### Complete Price Management Workflow

1. **Create a service without initial prices:**
```bash
POST /category/1/service
{
  "type": "Deep Conditioning Treatment"
}
```

2. **Add price options one by one:**
```bash
POST /category/1/service/2/price
{
  "duration": 30,
  "type": "minutes",
  "price": 40
}

POST /category/1/service/2/price
{
  "duration": 60,
  "type": "minutes", 
  "price": 70
}
```

3. **Update a specific price:**
```bash
PUT /category/1/service/2/price/1
{
  "duration": 35,
  "type": "minutes",
  "price": 45
}
```

4. **Replace all prices at once:**
```bash
PUT /category/1/service/2/prices
{
  "prices": [
    {"duration": 30, "type": "minutes", "price": 40},
    {"duration": 45, "type": "minutes", "price": 60},
    {"duration": 60, "type": "minutes", "price": 75}
  ]
}
```

### Integration with Service Management

The price management API works seamlessly with the existing service management:

- **Services can be created without initial prices** - Use price endpoints to add them later
- **Service updates only affect the service type** - Price modifications use dedicated endpoints
- **Service deletion cascades to prices** - All associated prices are automatically removed

## Frontend Integration Examples

### React/JavaScript Usage

```javascript
// Get all prices for a service
const getPrices = async (categoryId, serviceId) => {
  const response = await fetch(`/category/${categoryId}/service/${serviceId}/prices`);
  return response.json();
};

// Add a new price option
const addPrice = async (categoryId, serviceId, priceData, token) => {
  const response = await fetch(`/category/${categoryId}/service/${serviceId}/price`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify(priceData)
  });
  return response.json();
};

// Update multiple prices at once
const updateAllPrices = async (categoryId, serviceId, prices, token) => {
  const response = await fetch(`/category/${categoryId}/service/${serviceId}/prices`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    },
    body: JSON.stringify({ prices })
  });
  return response.json();
};
```

## Best Practices

1. **Price Organization**: Order prices by duration for better UX
2. **Bulk Updates**: Use bulk update endpoint when replacing multiple prices
3. **Error Handling**: Handle all validation and not-found errors appropriately
4. **UI Feedback**: Show clear messages about price management restrictions
5. **Data Consistency**: Validate prices on frontend before sending to API

This price management system provides complete flexibility for managing service pricing while maintaining data integrity and providing clear validation feedback.