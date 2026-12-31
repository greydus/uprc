# Uprc

A small Node.js application that generates illustrative codes inspired by Mexico's CURP (18 characters) and RFC (13 characters) structures. The page uses Bulma for its CSS framework and vanilla JavaScript modules, while the Node server validates requests and generates codes.

## Run locally

1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

Bulma is served locally from the installed npm package. The optional fonts are loaded from Google Fonts; no build step is required.

Browser code is organized into reusable modules under `client/`; code generation and HTTP helpers are under `lib/`.

## API

- `GET /api/health` reports server status.
- `POST /api/generate` accepts the form fields and returns `{ "code": "..." }`. Include `"format": "rfc"` for an RFC-inspired code; omitted format defaults to `"curp"`.

## Important

Generated codes are examples only. This tool does not issue official CURP or RFC identifiers, verify identity, or connect to government records. RFC homoclave and verification characters are illustrative and are not issued or validated by Mexico's tax authority. Do not use generated codes for identification or tax purposes. Form data is sent to the local Node.js server for processing and is not saved.
