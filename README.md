# AGECO Digital Platform — Public Showcase & Prototype Repository

[![Production Website](https://img.shields.io/badge/Live%20Production-agecohouse.in-14213D?style=flat)](https://agecohouse.in/)
[![Portfolio](https://img.shields.io/badge/Portfolio-Rohit%20Manaware-FF6B5B?style=flat)](https://ifeelrohit.github.io/Rohit-Digital-Portfolio/)

## Repository Scope & Architecture Distinction

This public repository contains **early public storefront pages, static website assets, administrative UI prototypes (`ageco-admin/`), and a mock API layer (`ageco-backend/Mock-api/`)** created during the evolution of the **AGECO Digital Platform (ADP)**.

> **Important:** This repository does **not** contain the complete live production backend, proprietary business logic, PostgreSQL database schemas/records, or server infrastructure configuration. The live production platform deployed at **[https://agecohouse.in/](https://agecohouse.in/)** runs a separate production stack (**React 18, TypeScript, Vite, Node.js, Express.js, PostgreSQL, Prisma ORM, and Nginx**) maintained privately for security and commercial confidentiality.

---

## Business Problem & Digital Solution

Automation & General Electric Co (AGECO) supplies consumer electrical goods and industrial switchgear, panels, cables, and motors. Previously, product specifications were fragmented across offline price sheets and static PDFs, delaying sales quotations.

The live AGECO Digital Platform centralizes:
- **Public Storefront:** Consumer and Professional equipment browsing by category, subcategory, and brand.
- **Technical Discovery:** Structured product specifications and Request-for-Quotation (RFQ) inquiry workflows.
- **Administrative Control Panel (Private Production):** Separate React/TypeScript/Express SPA with JWT authentication, RBAC, and enquiry pipeline tracking.

---

## Contents of This Public Repository

- `ageco-public/` — Static HTML/CSS/image storefront prototype pages
- `ageco-admin/` — Early HTML administrative interface prototype
- `ageco-backend/Mock-api/` — Client-side mock API helper (`shared-api.js`) for static demonstration

---

## Confidentiality & Security

No production credentials, environment variables, customer RFQs, or internal server configurations are stored in this repository.

## Author

**Rohit Manaware** — Business Systems & Digital Solutions Professional  
- Portfolio: [https://ifeelrohit.github.io/Rohit-Digital-Portfolio/](https://ifeelrohit.github.io/Rohit-Digital-Portfolio/)  
- LinkedIn: [https://www.linkedin.com/in/rohit-manaware/](https://www.linkedin.com/in/rohit-manaware/)
