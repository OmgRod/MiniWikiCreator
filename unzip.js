const fs = require("fs");
const pathModule = require("path");
const unzipper = require("unzipper");

async function unzipRepo(zipPath, tempUnzipPath) {
    if (!fs.existsSync(tempUnzipPath)) {
        fs.mkdirSync(tempUnzipPath, { recursive: true });
    }

    await new Promise((resolve, reject) => {
        fs.createReadStream(zipPath)
            .pipe(unzipper.Extract({ path: tempUnzipPath }))
            .on("close", resolve)
            .on("error", reject);
    });

    console.log("Unzipping complete.");
}

module.exports = { unzipRepo };