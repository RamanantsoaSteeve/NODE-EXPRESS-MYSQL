Todo API Backend
This project provides a simple REST API for managing a todo list, built with Express.js, TypeScript, and mysql2 for database interactions.
Features
View Tasks: Retrieve all tasks or a specific task by ID.
Delete Tasks: Remove individual tasks or clear all tasks.
Update Tasks: Modify a task's description or mark it as finished/not finished.
Database Connection Pooling: Efficient connection management using mysql2/promise.
Prerequisites
Node.js installed on your system.
A MySQL or MariaDB database instance running.
Installation and Setup
Clone the repository:
bash
git clone <repository_url>
cd <repository_folder_name>
Use code with caution.

Install dependencies:
bash
npm install
Use code with caution.

Create a .env file:
Create a file named .env in the root directory of the project. This file will store your database credentials.
env
DB_HOST=localhost
DB_USER=your_username
DB_PASSWORD=your_password
DB_NAME=your_database_name
PORT=3000
Use code with caution.

Database Schema:
Ensure your database (your_database_name) contains a table named todo with the following schema structure:
sql
CREATE TABLE todo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    description VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    update_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    fined_at TIMESTAMP NULL,
    is_finished BOOLEAN DEFAULT FALSE,
    author VARCHAR(100)
);
Use code with caution.

Running the Application
To start the server, run the following command:
bash
# This assumes you have compiled your TypeScript to JavaScript (e.g., using `tsc`)
# or are running it directly with a tool like `ts-node`.
node <name_of_your_compiled_js_file>.js

# If using ts-node for development:
# ts-node your_file_name.ts 
Use code with caution.

The server will start on the port specified in your .env file (default: http://localhost:3000).
API Endpoints
The API is accessible via various HTTP methods and routes. The base URL is http://localhost:3000.
Endpoint	Method	Description
/	GET	Serves the static index.html file (assumed to be in the same directory).
/recover/all	GET	Retrieves all todo items.
/recover/:id	GET	Retrieves a specific todo item by its ID.
/delete/:id	GET	Deletes a todo item by its ID.
/update/:id/:newtask	PUT	Updates the description of a todo item.
/deleteall	DELETE	Deletes all todo items from the database.
/:status/:id	PUT	Updates the is_finished status of a task. :status should be isfinish or notfinish.
Note on Delete/Update endpoints: The original code uses GET for a "delete" action and PUT with URL parameters for updates, which is functional but does not fully align with standard REST practices (e.g., typically DELETE methods would use a DELETE request, and data would be sent in a request body, not URL params).
Technologies Used
Express.js - Web server framework.
TypeScript - Programming language providing static typing.
mysql2 - MySQL client for Node.js with promise support.
dotenv - For loading environment variables.
