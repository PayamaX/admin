import fs from "node:fs";
import path from "node:path";

const swaggerName = process.argv[2];

const apiUrl = process.env.PAX_API_URL?.trim().replace(/\/+$/, "");

if (!swaggerName || !apiUrl) {
    console.error("Usage: PAX_API_URL=<base> node deps/swagger.js Public|Protected");
    process.exit(1);
}

const url = `${apiUrl}/v3/api-docs/${swaggerName.toLowerCase()}`;
const output = path.resolve(
    `deps/${swaggerName}Version1.json`
);

const response = await fetch(url);

if (!response.ok) {
    throw new Error(
        `Failed to download Swagger: ${url} ${response.status} ${response.statusText}`
    );
}

const content = await response.text();

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, content);

console.log(`Downloaded Swagger to ${output}`);