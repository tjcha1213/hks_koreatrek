// Extract only checked-in UI/source copy. Never read secrets or payment stores.
const fs = require("fs");
const ts = require("typescript-compiler");
const files = [
  ...fs
    .readdirSync("components")
    .filter((n) => n.endsWith(".tsx"))
    .map((n) => "components/" + n),
  "app/page.tsx",
  "app/layout.tsx",
  ...["people", "places", "things-to-do", "food", "organizers"].map(
    (n) => `app/${n}/page.tsx`,
  ),
  ...["trek", "explore", "locations", "routes"].map((n) => `content/${n}.ts`),
  "lib/payment-dashboard.ts",
  "app/organizers/actions.ts",
  "lib/payment-schema.ts",
  "lib/logistics.ts",
  "lib/notifications.ts",
  "app/organizers/notification-actions.ts",
  "app/organizers/logistics-actions.ts",
];
const source = new Set(
  JSON.parse(fs.readFileSync("content/locales/source.json", "utf8")),
);
function add(value) {
  const key = value.replace(/\s+/g, " ").trim();
  if (key && /[A-Za-z]/.test(key) && !/^(https?:|\/|#[\da-f]{3,8}$)/i.test(key))
    source.add(key);
}
function visit(node) {
  if (
    ts.isStringLiteral(node) ||
    ts.isNoSubstitutionTemplateLiteral(node) ||
    ts.isJsxText(node)
  )
    add(node.text);
  if (ts.isTemplateExpression(node))
    add(
      node.head.text +
        node.templateSpans
          .map((part, i) => `{${i}}` + part.literal.text)
          .join(""),
    );
  ts.forEachChild(node, visit);
}
for (const file of files)
  visit(
    ts.createSourceFile(
      file,
      fs.readFileSync(file, "utf8"),
      ts.ScriptTarget.Latest,
      true,
    ),
  );
for (const photo of Object.values(
  JSON.parse(fs.readFileSync("content/photos.json", "utf8")),
))
  add(photo.alt);
fs.writeFileSync(
  "content/locales/source.json",
  JSON.stringify([...source].sort(), null, 2) + "\n",
);
console.log(
  `${source.size} source strings. Run node scripts/generate-translations.mjs to fill missing translations.`,
);
