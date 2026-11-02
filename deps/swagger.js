import fs from "node:fs";
import path from "node:path";

const swaggerName = process.argv[2];

if (!swaggerName) {
    console.error("Usage: node deps/swagger.js Public|Protected");
    process.exit(1);
}

const url = `http://localhost:10000/swagger/Version1${swaggerName}/swagger.json`;
const output = path.resolve(
    `deps/${swaggerName}Version1.json`
);

const response = await fetch(url);

if (!response.ok) {
    throw new Error(
        `Failed to download Swagger: ${response.status} ${response.statusText}`
    );
}

const content = await response.text();

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, content);

console.log(`Downloaded Swagger to ${output}`);