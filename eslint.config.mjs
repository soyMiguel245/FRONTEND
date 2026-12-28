import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  { files: ["scripts/**/*.cjs", "*.cjs"], rules: { "@typescript-eslint/no-require-imports": "off" } },
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Código del HTML de los diseñadores: archivos que comparten variables globales.
    "public/micampus/**",
  ]),
]);

export default eslintConfig;
