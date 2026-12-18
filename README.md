# Storefront Checkout

A small online shop with a complete order and payment flow: browse products, build a cart, check out with a delivery address and pay through Razorpay. The backend is an ASP.NET Core Web API on SQL Server, and the frontend is React with TypeScript.

It runs out of the box without any payment keys. When no Razorpay keys are set, a test gateway stands in for the real checkout so the whole flow can be tried locally.

![Product list](docs/screenshots/1-products.png)

| Cart drawer | Cart |
| --- | --- |
| <img src="docs/screenshots/2-drawer.png" width="400" alt="Cart drawer"> | <img src="docs/screenshots/3-cart.png" width="400" alt="Cart"> |

| Checkout | Payment (test mode) |
| --- | --- |
| <img src="docs/screenshots/4-checkout.png" width="400" alt="Checkout"> | <img src="docs/screenshots/5-payment.png" width="400" alt="Payment"> |

![Order confirmed](docs/screenshots/6-confirmation.png)

### On mobile

| Home | Products | Cart |
| --- | --- | --- |
| <img src="docs/screenshots/mobile-1-home.png" width="250" alt="Home on mobile"> | <img src="docs/screenshots/mobile-2-products.png" width="250" alt="Products on mobile"> | <img src="docs/screenshots/mobile-3-cart.png" width="250" alt="Cart on mobile"> |

| Checkout | Payment | Order confirmed |
| --- | --- | --- |
| <img src="docs/screenshots/mobile-4-checkout.png" width="250" alt="Checkout on mobile"> | <img src="docs/screenshots/mobile-5-payment.png" width="250" alt="Payment on mobile"> | <img src="docs/screenshots/mobile-6-confirmed.png" width="250" alt="Order confirmed on mobile"> |

## Features

- Product catalogue with stock levels, and out-of-stock items that can't be added
- Server-side cart that survives page reloads
- Checkout with validation for Indian mobile numbers and PIN codes
- Prices are always taken from the database when the order is placed, never from the browser
- Razorpay payment with server-side signature verification
- Stock is reduced only after a payment is verified, with a concurrency check on stock updates
- An order stays in "Payment pending" if the customer closes the payment popup, and can be paid later
- Consistent error responses using Problem Details (RFC 9457)
- Slide-in cart drawer, a three-step checkout and a responsive layout that works on phones
- Keyboard friendly, with visible focus, labelled controls and reduced motion support

## Tech stack

| Area | Tools |
| --- | --- |
| API | .NET 10, ASP.NET Core Web API, EF Core 10 |
| Database | SQL Server 2022 (Docker) |
| Payments | Razorpay Orders API and Standard Checkout |
| Frontend | React 19, TypeScript, Vite, React Router |
| Tests | xUnit, NSubstitute |
| CI | GitHub Actions |

## Project structure

```
src/
  Storefront/                 ASP.NET Core host: controllers, error handling, startup
  Storefront.Domain/          Entities and business rules, repository and gateway interfaces
  Storefront.Services/        Use cases (cart, orders, payments) and DTOs
  Storefront.Infrastructure/  EF Core DbContext, migrations, repositories, payment gateways
tests/
  Storefront.Tests/           Unit tests for the domain, services and Razorpay signatures
web/                          React app
```

Dependencies point inwards. `Domain` has no references. `Services` depends only on `Domain` and talks to the database through repository interfaces. `Infrastructure` implements those interfaces with EF Core, and the API project wires everything up in `Program.cs` through `AddServices()` and `AddInfrastructure()`.

The rules live on the entities themselves. For example, `Cart.SetQuantity` checks stock and quantity limits, and `Order.MarkAsPaid` refuses a payment that belongs to a different gateway order or an order that's already paid.

## How the payment works

1. The customer places an order. The cart is turned into an order with prices copied from the database, and the cart is removed.
2. The browser asks the API to start a payment. The API creates a Razorpay order for the amount in paise and returns its id and the public key.
3. The browser opens Razorpay Checkout. When the customer pays, Razorpay returns a payment id and a signature.
4. The API checks the signature (HMAC-SHA256 of `order_id|payment_id` with the key secret), marks the order as paid and reduces stock.

The key secret never leaves the server.

## Running it locally

You'll need the .NET 10 SDK, Node.js 22, and Docker.

```bash
# 1. Start SQL Server
docker compose up -d

# 2. Run the API (applies migrations and seeds products on start)
dotnet run --project src/Storefront

# 3. In another terminal, run the shop
cd web
npm install
npm run dev
```

Open http://localhost:5173. The API runs on http://localhost:5080, and Vite proxies `/api` calls to it.

In development the test gateway is used, so the payment step shows a "Test mode" dialog where you can approve or cancel the payment.

### Using Razorpay test mode

Create a free Razorpay account, switch the dashboard to **Test Mode** and generate an API key. Then store the keys as user secrets so they stay out of the repo:

```bash
dotnet user-secrets --project src/Storefront set "Payments:Gateway" "razorpay"
dotnet user-secrets --project src/Storefront set "Payments:Razorpay:KeyId" "rzp_test_..."
dotnet user-secrets --project src/Storefront set "Payments:Razorpay:KeySecret" "..."
```

Restart the API and the real Razorpay Checkout opens instead. Use the test cards and UPI ids from Razorpay's documentation to complete a payment.

## Running the tests

```bash
dotnet test
```

## API

| Method | Route | Description |
| --- | --- | --- |
| GET | `/api/products` | List products |
| GET | `/api/products/{id}` | Get one product |
| POST | `/api/carts` | Create a cart |
| GET | `/api/carts/{cartId}` | Get a cart |
| PUT | `/api/carts/{cartId}/items/{productId}` | Set the quantity of a product (0 removes it) |
| DELETE | `/api/carts/{cartId}/items/{productId}` | Remove a product from the cart |
| POST | `/api/orders` | Place an order from a cart |
| GET | `/api/orders/{orderId}` | Get an order |
| POST | `/api/orders/{orderId}/payment` | Start a payment and get the gateway order |
| POST | `/api/orders/{orderId}/payment/confirm` | Verify the payment and mark the order as paid |

The OpenAPI document is available at `/openapi/v1.json` while running in development.

## What I'd add next

- Razorpay webhooks, so an order is still marked paid if the browser closes right after payment
- Customer accounts and order history
- Product images stored in blob storage instead of the web app

## Credits

The product images in `web/public/images` are original SVG illustrations made for this project, so they are free to reuse with the code.
