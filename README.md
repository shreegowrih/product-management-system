# Product Management System

A full-stack mini-project built according to the uploaded college specification:
- Frontend: HTML5, Bootstrap 5 and Vanilla JavaScript (`fetch()`)
- Backend: Java Spring Boot REST API
- Persistence: Spring Data JPA / Hibernate
- Database: MySQL
- Architecture: Controller -> Service -> Repository -> MySQL

## 1. Requirements

Install:
1. JDK 17 or later (JDK 17 is the configured project version).
2. Eclipse IDE for Enterprise Java and Web Developers (or Eclipse with Spring Tools).
3. MySQL Server and MySQL Workbench (or XAMPP with MySQL).
4. Internet connection for the first Maven dependency download and Bootstrap CDN.

Check Java in Command Prompt:
```bash
java -version
```

## 2. Create the database

### Option A — automatic database creation
The application uses `createDatabaseIfNotExist=true`. If MySQL is running and the configured account has permission, Spring Boot creates `product_management_db` automatically. Hibernate creates the `Products` table.

### Option B — run the SQL file
1. Open MySQL Workbench.
2. Open `database/product_management_db.sql`.
3. Execute the script.
4. It creates the database, table and five optional sample products.

## 3. Configure MySQL username and password

Open:
`src/main/resources/application.properties`

Default settings:
```properties
spring.datasource.url=jdbc:mysql://localhost:3306/product_management_db?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata
spring.datasource.username=root
spring.datasource.password=
```

If your MySQL root account has a password, enter it after `spring.datasource.password=`. Keep the MySQL service running.

## 4. Import into Eclipse

1. Extract `ProductManagementSystem.zip` to a folder such as `C:\Users\YourName\eclipse-workspace`.
2. Open Eclipse.
3. Select **File -> Import**.
4. Select **Maven -> Existing Maven Projects** and click **Next**.
5. Browse to the extracted `ProductManagementSystem` folder.
6. Eclipse should detect `pom.xml`. Select it and click **Finish**.
7. Wait for Maven to download dependencies. If needed, right-click the project -> **Maven -> Update Project**.
8. Expand `src/main/java`.
9. Open `ProductManagementApplication.java`.
10. Right-click the file -> **Run As -> Java Application** (or **Spring Boot App** if Spring Tools is installed).

The Console should show that the application started on port 8080. Resolve any MySQL connection error by checking the MySQL service and credentials.

## 5. Open the frontend

In Chrome, open:

`http://localhost:8080/`

Do not open `index.html` directly from File Explorer. The page is served by Spring Boot and calls the REST API.

## 6. REST API endpoints

Base URL: `http://localhost:8080/api/v1/products`

| Method | Endpoint | Purpose | Success |
|---|---|---|---|
| POST | `/api/v1/products` | Add product | 201 |
| GET | `/api/v1/products` | Display all products | 200 |
| GET | `/api/v1/products/{productId}` | Get product by ID | 200 |
| PUT | `/api/v1/products/{productId}` | Update product | 200 |
| DELETE | `/api/v1/products/{productId}` | Delete product | 204 |
| GET | `/api/v1/products/reports/price?minPrice=500` | Filter by minimum price | 200 |
| GET | `/api/v1/products/reports/category?category=Electronics` | Filter by category | 200 |
| GET | `/api/v1/products/reports/top-stock?limit=5` | Top stock products | 200 |

### Example JSON for POST and PUT
```json
{
  "productName": "Wireless Mouse",
  "category": "Electronics",
  "price": 599.00,
  "quantity": 25
}
```

## 7. Validation and stock rules

- Product name is required (maximum 100 characters).
- Category is required (maximum 50 characters).
- Price must be greater than 0.00.
- Quantity must be 0 or greater.
- A low-stock badge is shown when quantity is below 5.
- Quantity-based report sorts highest stock first.

## 8. Project package structure

```text
ProductManagementSystem
├── pom.xml
├── database
│   └── product_management_db.sql
├── src
│   └── main
│       ├── java/com/example/productmanagement
│       │   ├── ProductManagementApplication.java
│       │   ├── controller
│       │   │   └── ProductController.java
│       │   ├── dto
│       │   │   └── ProductDTO.java
│       │   ├── entity
│       │   │   └── Product.java
│       │   ├── exception
│       │   │   ├── GlobalExceptionHandler.java
│       │   │   └── ResourceNotFoundException.java
│       │   ├── repository
│       │   │   └── ProductRepository.java
│       │   └── service
│       │       ├── ProductService.java
│       │       └── ProductServiceImpl.java
│       └── resources
│           ├── application.properties
│           └── static
│               ├── index.html
│               ├── css/style.css
│               └── js/app.js
└── README.md
```

## 9. Troubleshooting

**Access denied for user 'root'**  
Set the correct MySQL password in `application.properties`.

**Communications link failure / connection refused**  
Start MySQL and confirm it is listening on port 3306.

**Port 8080 already in use**  
Stop the other application using port 8080, or change `server.port=8081` and open `http://localhost:8081/`.

**Maven dependencies are not downloading**  
Check internet access, then right-click project -> Maven -> Update Project.

**Java version error**  
Use JDK 17 or later and set Eclipse's Installed JRE to that JDK. This project is configured for Java 17.

**Whitelabel Error Page**  
Confirm the app started successfully and visit `http://localhost:8080/`.

## 10. Demonstration checklist

1. Start MySQL.
2. Run the Spring Boot application from Eclipse.
3. Open the dashboard.
4. Add a product.
5. Edit the product.
6. Search/filter by category.
7. Run minimum-price report.
8. Run category report.
9. Run top-stock report.
10. Delete a product and verify the row is removed from MySQL.

Take your own screenshots of the running application and MySQL table for your lab submission.
## Project Screenshots

### Add Product
[View Screenshot](https://github.com/shreegowrih/product-management-system/blob/main/ADD%20PRODUCT.png)

### Dashboard
[View Screenshot](https://github.com/shreegowrih/product-management-system/blob/main/DASHBOARD.png)

### Delete Product
[View Screenshot](https://github.com/shreegowrih/product-management-system/blob/main/DELETE%20PRODUCT.png)

### Edit Product
[View Screenshot](https://github.com/shreegowrih/product-management-system/blob/main/EDIT%20PRODUCT.png)

https://product-management-system-production-7a797c42.up.railway.app/
