import fs from "node:fs";
import path from "node:path";

const migrationDir = path.resolve("supabase/migrations");
const remoteFile = path.resolve(process.argv[2] || "supabase-remote-migrations.txt");
const reportFile = path.resolve("migration-drift-report.md");

if (!fs.existsSync(migrationDir)) {
  throw new Error(`Migration directory not found: ${migrationDir}`);
}
if (!fs.existsSync(remoteFile)) {
  throw new Error(`Remote migration list not found: ${remoteFile}`);
}

const localFiles = fs.readdirSync(migrationDir)
  .filter((name) => /^\d+_.+\.sql$/i.test(name))
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
const localVersions = localFiles.map((name) => name.split("_", 1)[0]);
const remoteVersions = fs.readFileSync(remoteFile, "utf8")
  .split(/\r?\n/)
  .map((value) => value.trim())
  .filter(Boolean)
  .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

const duplicates = (values) => [...new Set(values.filter((value, index) => values.indexOf(value) !== index))];
const localSet = new Set(localVersions);
const remoteSet = new Set(remoteVersions);
const matching = [...localSet].filter((version) => remoteSet.has(version)).sort();
const localOnly = [...localSet].filter((version) => !remoteSet.has(version)).sort();
const remoteOnly = [...remoteSet].filter((version) => !localSet.has(version)).sort();
const localDuplicates = duplicates(localVersions);
const remoteDuplicates = duplicates(remoteVersions);

const list = (items) => items.length ? items.map((item) => `- \`${item}\``).join("\n") : "- Tidak ada";
const generatedAt = new Date().toISOString();
const report = [
  "# KasUsaha Lite — migration drift audit",
  "",
  `- Generated: ${generatedAt}`,
  "- Mode: read-only; tidak menjalankan, mengubah, atau menghapus migrasi.",
  `- File migrasi lokal: **${localVersions.length}**`,
  `- Versi migrasi remote: **${remoteVersions.length}**`,
  `- Versi cocok: **${matching.length}**`,
  `- Hanya di repository: **${localOnly.length}**`,
  `- Hanya di database: **${remoteOnly.length}**`,
  "",
  "## Hanya di repository",
  list(localOnly),
  "",
  "## Hanya di database",
  list(remoteOnly),
  "",
  "## Duplikasi versi",
  `- Lokal: ${localDuplicates.length ? localDuplicates.join(", ") : "Tidak ada"}`,
  `- Remote: ${remoteDuplicates.length ? remoteDuplicates.join(", ") : "Tidak ada"}`,
  "",
  "## Interpretasi",
  "Perbedaan versi adalah sinyal untuk rekonsiliasi, bukan bukti bahwa migrasi belum diterapkan atau database rusak. Jangan menjalankan db push, reset, replay, atau memperbaiki migration history hanya berdasarkan laporan ini. Telusuri isi SQL historis dan lakukan schema diff pada lingkungan lokal/terisolasi terlebih dahulu.",
  "",
].join("\n");

fs.writeFileSync(reportFile, report, "utf8");
console.log(`Migration audit: local=${localVersions.length}, remote=${remoteVersions.length}, matched=${matching.length}, local-only=${localOnly.length}, remote-only=${remoteOnly.length}`);
console.log(`Report written to ${reportFile}`);
if (localDuplicates.length || remoteDuplicates.length) {
  console.error("Duplicate migration versions detected.");
  process.exitCode = 1;
} else if (localOnly.length || remoteOnly.length) {
  console.error("Migration version drift detected. Review migration-drift-report.md and reconcile the schema history before release. No database changes were made.");
  process.exitCode = 1;
}
