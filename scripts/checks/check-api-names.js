// Fails if any custom object or field API name isn't CamelCase before its suffix.

const fs = require("fs");
const path = require("path");

const dir = process.argv[2] || "force-app";

const METADATA_ENDINGS = [".object-meta.xml", ".field-meta.xml"];
const CUSTOM_SUFFIX = /__(c|mdt|e)$/;
const CAMEL_CASE = /^[A-Z][A-Za-z0-9]*$/;

const failures = [];
let checked = 0;

for (const filePath of fs.readdirSync(dir, { recursive: true })) {
  const fileName = path.basename(filePath);
  const ending = METADATA_ENDINGS.find((e) => fileName.endsWith(e));
  if (!ending) continue;

  const apiName = fileName.slice(0, -ending.length);
  if (!CUSTOM_SUFFIX.test(apiName)) continue;

  checked++;
  const stem = apiName.replace(CUSTOM_SUFFIX, "");
  if (!CAMEL_CASE.test(stem)) {
    failures.push({ apiName, file: path.join(dir, filePath) });
  }
}

for (const { apiName, file } of failures) {
  console.log(`::error file=${file},title=API name not CamelCase::${apiName}`);
}

console.log(
  `Naming check: ${checked} custom name(s) checked, ${failures.length} failure(s).`
);
process.exit(failures.length > 0 ? 1 : 0);
