# Playwright E2E + API Test Suite

[![Playwright Tests](https://github.com/Samiul-Sami-New/playwright-e2e-showcase/actions/workflows/playwright.yml/badge.svg)](https://github.com/Samiul-Sami-New/playwright-e2e-showcase/actions/workflows/playwright.yml)

A production-style test suite built with **Playwright + TypeScript**. It covers a web shop UI on **Chromium, Firefox and WebKit** plus a REST API, and runs in **GitHub Actions** on every push. The HTML report is published automatically, so you can open the latest results in your browser:

**📊 Live test report: https://samiul-sami-new.github.io/playwright-e2e-showcase/**

![Playwright HTML report: 39 passed across Chromium, Firefox, WebKit and API](docs/report.png)

## What is tested
| Area | Site / API | Tests |
|---|---|---|
| Login | [Swag Labs](https://www.saucedemo.com) | valid login, locked-out user, wrong password, empty username |
| Cart | Swag Labs | badge count on add/remove, cart survives a page reload |
| Sorting | Swag Labs | price low→high, high→low, name Z→A |
| Checkout | Swag Labs | full purchase of two items with **subtotal + tax = total** check, missing postal code error |
| Booking API | [Restful Booker](https://restful-booker.herokuapp.com) | auth token, create → read → partial update → delete, update without token is refused, bad credentials |

**11 UI tests × 3 browsers + 6 API tests = 39 test runs** per pipeline.

## How it is built
- **Page Object Model**: every page is a class in [`pages/`](pages); tests never touch raw selectors.
- **Custom fixtures**: [`fixtures/test.ts`](fixtures/test.ts) injects page objects and a ready `loggedIn` state, so tests stay short and readable.
- **Stable locators**: `data-test` attributes and roles, no brittle XPath or CSS chains, no fixed waits.
- **Secrets out of code**: credentials come from `.env` locally and from GitHub Secrets in CI.
- **CI/CD**: type check → tests on 3 browsers + API → HTML report deployed to GitHub Pages. Retries, traces, screenshots and videos are kept for failures. A weekly scheduled run catches changes on the sites under test.

```
├── .github/workflows/playwright.yml   # CI pipeline + report publishing
├── fixtures/test.ts                   # custom fixtures (page objects, logged-in state)
├── pages/                             # Page Objects: Login, Inventory, Cart, Checkout
├── tests/
│   ├── ui/                            # login, cart, sorting, checkout
│   └── api/                           # booking API lifecycle
├── utils/env.ts                       # fail-fast env variable helper
└── playwright.config.ts               # browsers, base URLs, reporters
```

## Run it locally
```bash
npm ci
npx playwright install
cp .env.example .env      # public demo accounts of the two practice sites
npm test                  # everything
npm run test:ui           # UI only, 3 browsers
npm run test:api          # API only
npm run report            # open the HTML report
```

## Need this for your app?
I'm a Senior QA Engineer with 11+ years of experience. I set up Playwright suites like this one for real products: E2E and API tests, Page Objects, cross-browser runs and a CI pipeline that reports every result.
