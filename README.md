# wecom online: interactive demo

**The redesigned digital customer journey of wecom, an Israeli mobile operator:** joining and choosing a plan, SIM/eSIM activation, account management and an online shop for phones and devices.

Product design and the full front end by **Liat Inbar Reis**.

**▶ Explore:** [Full demo](https://liatinbar.github.io/wecom-demo/) · [Online shop](https://liatinbar.github.io/wecom-demo/shop/) · **📖 [Full case study](https://liatinbar.github.io/portfolio/work/wecom.html)**

<img src="docs/cover.jpg" width="720" alt="wecom online on desktop and mobile">

> This demo runs on sample data and simulates the product's business logic. It isn't connected to any live customer or backend system. Please don't enter real personal or payment details.

| | |
|---|---|
| **Role** | Product strategy · UX/UI design · front-end development · AI-assisted development |
| **Scope** | Onboarding · SIM/eSIM activation · Account Settings · Online Shop · design system · Hebrew and English |
| **Stack** | React 18 · TypeScript · Vite · Playwright · GitHub Actions · OpenAPI 3.1 |

## The journey

| Flow | What it covers |
|---|---|
| **Onboarding** | A 4-step purchase for private and business customers: number porting or a new number, and home delivery |
| **SIM/eSIM activation** | Six activation scenarios, each with its own verification steps and business rules |
| **Account Settings** | Line and account management for up to 14 lines, international rates, and a permission-based representative mode |
| **Online Shop** | Product discovery, search, filters, product pages and a cart |

## What was delivered

Instead of handing over designs for an agency to build from scratch, I delivered the complete customer-facing front end, so the agency could focus on the backend and integration:

- UI for the whole product, built on one design system
- A React and TypeScript front end in Hebrew and English
- A demo server that implements the real business rules (identity checks, porting hours, activation steps)
- 44 API operations documented in OpenAPI 3.1
- 125 automated Playwright browser tests, run through GitHub Actions on every change
- Developer documentation and a go-live checklist

## About this repository

This repository holds only the **built demo** that GitHub Pages serves. The source code is kept in a private repository.
