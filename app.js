// Hostinger starts this file. The app itself runs from the server folder.
const path = require("node:path");

process.chdir(__dirname + "/server");
// npx sits next to node. On Hostinger that folder is not in PATH, so add it.
process.env.PATH = path.dirname(process.execPath) + path.delimiter + process.env.PATH;
import("./server/src/index.js");
