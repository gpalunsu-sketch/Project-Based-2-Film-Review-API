const fs = require("fs");
const path = require("path");
const YAML = require("yaml");

const docsDir = path.join(__dirname, "..", "docs");

const raidFile = path.join(docsDir, "OpenAPI-Raid.yaml");
const putriFile = path.join(docsDir, "OpenAPI-Putri-tmdb-weather.yaml");
const outputFile = path.join(docsDir, "openapi.yaml");

const raid = YAML.parse(fs.readFileSync(raidFile, "utf8"));
const putri = YAML.parse(fs.readFileSync(putriFile, "utf8"));

const merged = {
  openapi: "3.0.3",
  info: {
    title: "Film Review API - Dokumentasi Gabungan Kelompok 1",
    version: "2.0.0",
    description:
      "Dokumentasi gabungan API Review Film, versi v1 dan v2, GraphQL, TMDB, serta Open-Meteo."
  },
  servers: raid.servers,
  security: raid.security,
  tags: [
    { name: "Review (lama)", description: "Endpoint review versi lama" },
    { name: "v1", description: "API versi 1 dengan header Sunset dan Link" },
    { name: "v2", description: "API versi 2" },
    { name: "GraphQL", description: "Query dan mutation film/review" },
    ...putri.tags
  ],
  paths: {
    ...raid.paths,
    ...putri.paths
  },
  components: {
    securitySchemes: {
      ...raid.components.securitySchemes,
      ...putri.components.securitySchemes
    },
    headers: {
      ...raid.components.headers,
      ...putri.components.headers
    },
    responses: {
      ...raid.components.responses,
      ...putri.components.responses
    },
    schemas: {
      ...raid.components.schemas,
      ...putri.components.schemas
    }
  }
};

const yamlOutput = YAML.stringify(merged);

fs.writeFileSync(outputFile, yamlOutput, "utf8");

console.log("OpenAPI gabungan berhasil dibuat:");
console.log(outputFile);
console.log("Jumlah endpoint:", Object.keys(merged.paths).length);