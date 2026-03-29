const fs = require("fs");
const pathModule = require("path");

function moveFiles(sourcePath, destinationPath) {
    const items = fs.readdirSync(sourcePath);

    if (!fs.existsSync(destinationPath)) {
        fs.mkdirSync(destinationPath, { recursive: true });
    }

    for (const item of items) {
        const srcPath = pathModule.join(sourcePath, item);
        const destPath = pathModule.join(destinationPath, item);

        if (fs.existsSync(srcPath)) {
            try {
                const stats = fs.lstatSync(srcPath);

                if (stats.isDirectory()) {
                    fs.cpSync(srcPath, destPath, { recursive: true });
                } else {
                    const destDir = pathModule.dirname(destPath);
                    if (!fs.existsSync(destDir)) {
                        fs.mkdirSync(destDir, { recursive: true });
                    }
                    fs.copyFileSync(srcPath, destPath);
                }

                fs.rmSync(srcPath, { recursive: true, force: true });
            } catch (err) {
                console.error(`Error moving file or folder: ${srcPath} -> ${destPath}`, err.message);
            }
        } else {
            console.warn(`Warning: Source file or directory does not exist: ${srcPath}`);
        }
    }

    try {
        fs.rmSync(sourcePath, { recursive: true, force: true });
    } catch (err) {
        console.error("Error removing source folder:", err.message);
    }
}

module.exports = { moveFiles };