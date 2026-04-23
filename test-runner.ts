import { runDiagnostics } from "./core/tests/diagnostics";

async function main() {
  try {
    await runDiagnostics();
    process.exit(0);
  } catch (error) {
    console.error("Test execution failed:", error);
    process.exit(1);
  }
}

main();
