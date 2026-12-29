# Integrations

This directory contains integrations that complement the Notion Archive without merging unrelated production environments into the archive's own static site.

## OpenBSP API

- [Integration and operating guide](OPENBSP-API.md)
- [Secure JavaScript client and signed webhook examples](examples/README.md)
- [Upstream repository](https://github.com/matiasbattocchia/open-bsp-api)
- Local source path: \`integrations/open-bsp-api\` (Git submodule)

Initialize or refresh the source checkout:

\`\`\`bash
git submodule update --init --recursive
\`\`\`

The submodule pins a specific upstream commit. Update it deliberately through the documented sync workflow and review the resulting diff before merging.

## Boundaries

The archive remains a static GitHub Pages site. OpenBSP is a separate Deno + Supabase application and must be deployed to its own Supabase project. No production RUA Worker, DEWAWIBU WEB database, Meta app, TikTok account, access token, or customer data is copied or changed by adding this submodule.

The examples are server-side reference code. Never place an OpenBSP organization API key in browser JavaScript or a public GitHub Pages site.
