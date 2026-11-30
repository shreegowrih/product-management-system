CREATE DATABASE IF NOT EXISTS product_management_db;
USE product_management_db;

CREATE TABLE IF NOT EXISTS Products (
    ProductID INT PRIMARY KEY AUTO_INCREMENT,
    ProductName VARCHAR(100) NOT NULL,
    Category VARCHAR(50) NOT NULL,
    Price DECIMAL(10,2) NOT NULL,
    Quantity INT NOT NULL
);

-- Optional sample records for initial testing:
INSERT INTO Products (ProductName, Category, Price, Quantity) VALUES
('Wireless Mouse', 'Electronics', 599.00, 25),
('Mechanical Keyboard', 'Electronics', 2499.00, 12),
('Notebook Set', 'Stationery', 149.00, 3),
('Office Chair', 'Furniture', 5499.00, 0),
('USB-C Cable', 'Accessories', 299.00, 40);
