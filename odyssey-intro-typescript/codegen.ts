import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
     schema: "./src/schema.graphql",
     generates: {
    "./src/types.ts": {
        plugins: ["typescript", "typescript-resolvers"],
        config: {
            contextType: "../src/context#DataSourceContext", //when generating context use this config
        },
    },
  },
};

export default config;