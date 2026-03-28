# API Testing Results

Generated: 2026-03-05T20:54:47

## Health Check
```json
{
    "status":  "ok",
    "service":  "enterprise-platform",
    "timestamp":  "2026-03-05T19:54:46.828Z"
}
```

## Unauthorized Access Test (`GET /api/reports`)
Status: 401

## Login (`POST /api/auth/login`)
```json
{
    "user":  {
                 "id":  "94ff24cc-3468-4aaf-8bb2-182c1c1faf45",
                 "name":  "Platform Admin",
                 "email":  "admin@enterprise.local",
                 "role":  "admin"
             }
}
```

## Current User (`GET /api/auth/me`)
```json
{
    "user":  {
                 "id":  "94ff24cc-3468-4aaf-8bb2-182c1c1faf45",
                 "email":  "admin@enterprise.local",
                 "name":  "Platform Admin",
                 "role":  "admin"
             }
}
```
http://localhost:3001/api/auth/me
## Products (`GET /api/products?page=1&pageSize=3`)
```json
{
    "data":  [
                 {
                     "id":  "6789d0c9-b778-46c3-b744-a2b43bb43994",
                     "name":  "Enterprise Laptop",
                     "description":  "Secure business device with managed OS image",
                     "category":  "hardware",
                     "price":  1499,
                     "stock":  24,
                     "status":  "active",
                     "createdAt":  "2026-03-05T19:52:02.803Z",
                     "updatedAt":  "2026-03-05T19:52:02.803Z"
                 },
                 {
                     "id":  "3bedc570-6488-4fce-9c87-361b90c7e43a",
                     "name":  "Team Collaboration License",
                     "description":  "Annual SaaS license for collaboration workflows",
                     "category":  "software",
                     "price":  299,
                     "stock":  500,
                     "status":  "active",
                     "createdAt":  "2026-03-05T19:52:02.803Z",
                     "updatedAt":  "2026-03-05T19:52:02.803Z"
                 }
             ],
    "pagination":  {
                       "page":  1,
                       "pageSize":  3,
                       "total":  2,
                       "totalPages":  1
                   }
}
```

## Reports (`GET /api/reports`)
```json
{
    "data":  {
                 "users":  1,
                 "orders":  0,
                 "totalRevenue":  0,
                 "activeProducts":  2,
                 "lowStockCount":  0,
                 "lastAuditEvents":  [
                                         {
                                             "id":  "d89c17a5-059d-4350-ac2a-fcbfbf211924",
                                             "action":  "auth.login",
                                             "resource":  "user",
                                             "resourceId":  "94ff24cc-3468-4aaf-8bb2-182c1c1faf45",
                                             "actorId":  "94ff24cc-3468-4aaf-8bb2-182c1c1faf45",
                                             "ip":  "::1",
                                             "createdAt":  "2026-03-05T19:54:47.144Z"
                                         },
                                         {
                                             "id":  "2fdc649f-f83e-4694-bf67-2ee83a2cd8ae",
                                             "action":  "auth.login",
                                             "resource":  "user",
                                             "resourceId":  "94ff24cc-3468-4aaf-8bb2-182c1c1faf45",
                                             "actorId":  "94ff24cc-3468-4aaf-8bb2-182c1c1faf45",
                                             "ip":  "::1",
                                             "createdAt":  "2026-03-05T19:52:03.015Z"
                                         }
                                     ]
             }
}
```

## Activity (`GET /api/activity?cursor=0&limit=3`)
```json
{
    "data":  [
                 {
                     "id":  "d89c17a5-059d-4350-ac2a-fcbfbf211924",
                     "action":  "auth.login",
                     "resource":  "user",
                     "resourceId":  "94ff24cc-3468-4aaf-8bb2-182c1c1faf45",
                     "actorId":  "94ff24cc-3468-4aaf-8bb2-182c1c1faf45",
                     "ip":  "::1",
                     "createdAt":  "2026-03-05T19:54:47.144Z"
                 },
                 {
                     "id":  "2fdc649f-f83e-4694-bf67-2ee83a2cd8ae",
                     "action":  "auth.login",
                     "resource":  "user",
                     "resourceId":  "94ff24cc-3468-4aaf-8bb2-182c1c1faf45",
                     "actorId":  "94ff24cc-3468-4aaf-8bb2-182c1c1faf45",
                     "ip":  "::1",
                     "createdAt":  "2026-03-05T19:52:03.015Z"
                 }
             ],
    "nextCursor":  2,
    "hasMore":  false
}
```
