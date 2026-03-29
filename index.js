#!/usr/bin/env node

const axios = require("axios");
const { program } = require("commander");
const fs = require("fs");
const pathModule = require("path");
const { downloadRepo } = require("./download");
const { unzipRepo } = require("./unzip");
const { moveFiles } = require("./move");

program
  .argument("<name>", "Name of the wiki folder")
  .option("--version <version>", "Version of the release", "latest")
  .option("--install, -i", "Install required packages after setup", false)
  .option("--path <path>", "Custom path for the wiki folder")
  .option("--ignore-no-empty-path", "Ignore if the folder is not empty", false)
  .parse(process.argv);

const options = program.opts();
const [name] = program.args;
const version = options.version;
const destinationPath = pathModule.resolve(options.path || name);

async function main(repoUrl, destinationPath) {
  const tempZipPath = pathModule.join(require("os").tmpdir(), "repo.zip");
  const tempUnzipPath = pathModule.join(require("os").tmpdir(), "unzipped");

  try {
    if (fs.existsSync(destinationPath)) {
      const contents = fs.readdirSync(destinationPath);
      if (contents.length > 0 && !options.ignoreNoEmptyPath) {
        console.warn(
          `Warning: The destination folder '${destinationPath}' is not empty.`
        );
        return;
      }
    }

    await downloadRepo(repoUrl, tempZipPath);
    await unzipRepo(tempZipPath, tempUnzipPath);

    const unzippedContents = fs.readdirSync(tempUnzipPath);
    if (unzippedContents.length === 1) {
      const firstFolder = pathModule.join(tempUnzipPath, unzippedContents[0]);
      moveFiles(firstFolder, destinationPath);
    } else {
      console.error("Unexpected structure in unzipped directory:", unzippedContents);
    }

    console.log("Operation complete. Files moved to:", destinationPath);

    if (options.install) {
      console.log("Installing dependencies...");
      const { execSync } = require("child_process");
      execSync("npm install", { cwd: destinationPath, stdio: "inherit" });
    }
  } catch (err) {
    console.error("Error during operation:", err.message);
  }
}

const repoUrl = `https://api.github.com/repos/OmgRod/MiniWiki/zipball/${version}`;
main(repoUrl, destinationPath);
