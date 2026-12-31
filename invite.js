"use strict";
function parseInvite(value) {
  const found = /^wicos-snes:\/\/sala\/([1-9][0-9]{5})\/?$/i.exec(String(value).trim());
  return found ? found[1] : "";
}
if (typeof module !== "undefined") module.exports = {parseInvite};
