const axios = require("axios");
const fs = require("fs");

async function downloadRepo(repoUrl, tempZipPath) {
    console.log("Fetching latest release info...");
    const response = await axios.get(repoUrl, { responseType: "stream" });

    console.log("Downloading zip file to:", tempZipPath);
    const writer = fs.createWriteStream(tempZipPath);
    response.data.pipe(writer);

    await new Promise((resolve, reject) => {
        writer.on("finish", resolve);
        writer.on("error", reject);
    });

    if (!fs.existsSync(tempZipPath)) {
        throw new Error("Zip file was not downloaded successfully.");
    }
}

module.exports = { downloadRepo };