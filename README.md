# NexCart Commerce Platform — Backend

REST API backend for the NexCart commerce platform, built with NestJS, Node.js and TypeScript.

## APIs
- Auth: login, refresh, logout, current user
- Dashboard summary: GMV, commission revenue and entity counts
- Vendors, products/inventory, orders and settlements/payouts CRUD
- Commission and payout calculation with duplicate-payout protection

## Features
- Modules, controllers, services and dependency injection
- Request validation and centralized error handling with correct HTTP status codes
- Pagination, filtering, CSV exports and CORS for Angular integration

## Frontend
Angular app: https://github.com/panugantisuresh09/webapplication

## Run locally
npm install
npm run start:dev
