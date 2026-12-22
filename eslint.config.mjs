// ESLint 9 flat config. Run with `npm run lint`.
import { defineConfig, globalIgnores } from "eslint/config";
import jsxA11y from "eslint-plugin-jsx-a11y";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores(["out/", "**/.wrangler/", "public/", "media-src/"]),
  {
    files: ["**/*.{js,mjs,ts,tsx}"],
    extends: [
      react.configs.flat.recommended,
      // The automatic JSX runtime does not need React in scope.
      react.configs.flat["jsx-runtime"],
      jsxA11y.flatConfigs.recommended,
      reactHooks.configs["recommended-latest"],
    ],
    // The API level preact/compat implements. React itself is not a dependency,
    // so the plugin cannot detect it.
    settings: {
      react: { version: "18.3" },
      // Check components/Image.tsx like the <img> it renders.
      "jsx-a11y": { components: { Image: "img" } },
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.recommended],
    // TypeScript already checks props.
    rules: { "react/prop-types": "off" },
  },
]);
