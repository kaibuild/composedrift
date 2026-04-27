#!/usr/bin/env node
import { Command, InvalidArgumentError } from "commander";
import { getPackageVersion, runScan, shouldFail, type FailOn, type OutputFormat } from "./index.js";
import { renderJsonReport } from "./report/json.js";
import { renderMarkdownReport } from "./report/markdown.js";

const program = new Command();

program
  .name("composedrift")
  .description("Runtime drift detector for self-hosted Docker Compose stacks.")
  .version(getPackageVersion());

program
  .command("scan")
  .description("Compare docker-compose.yml with exported Docker runtime state.")
  .requiredOption("--compose <path>", "Path to docker-compose.yml")
  .requiredOption("--docker-ps <path>", "Path to docker ps JSONL output")
  .requiredOption("--docker-inspect <path>", "Path to docker inspect JSON array output")
  .requiredOption("--docker-volumes <path>", "Path to docker volume ls JSONL output")
  .option("--format <format>", "Output format: markdown or json", parseFormat, "markdown")
  .option("--fail-on <severity>", "Exit 1 when findings meet threshold: high, medium, low, none", parseFailOn, "none")
  .action(async (options: {
    compose: string;
    dockerPs: string;
    dockerInspect: string;
    dockerVolumes: string;
    format: OutputFormat;
    failOn: FailOn;
  }) => {
    try {
      const result = await runScan({
        composeFile: options.compose,
        dockerPsFile: options.dockerPs,
        dockerInspectFile: options.dockerInspect,
        dockerVolumesFile: options.dockerVolumes
      });

      const output = options.format === "json"
        ? renderJsonReport(result)
        : renderMarkdownReport(result);
      process.stdout.write(output);
      process.exitCode = shouldFail(result.findings, options.failOn) ? 1 : 0;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      process.stderr.write(`ComposeDrift error: ${message}\n`);
      process.exitCode = 2;
    }
  });

program.exitOverride();

try {
  await program.parseAsync(process.argv);
} catch (error) {
  if (error instanceof InvalidArgumentError) {
    process.stderr.write(`ComposeDrift error: ${error.message}\n`);
  } else if (error instanceof Error) {
    process.stderr.write(`${error.message}\n`);
  }
  process.exitCode = 2;
}

function parseFormat(value: string): OutputFormat {
  if (value === "markdown" || value === "json") {
    return value;
  }

  throw new InvalidArgumentError("format must be markdown or json");
}

function parseFailOn(value: string): FailOn {
  if (value === "high" || value === "medium" || value === "low" || value === "none") {
    return value;
  }

  throw new InvalidArgumentError("fail-on must be high, medium, low, or none");
}
