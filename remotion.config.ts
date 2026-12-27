/**
 * Note: When using the Node.JS APIs, the config file
 * doesn't apply. Instead, pass options directly to the APIs.
 *
 * All configuration options: https://remotion.dev/docs/config
 */

import { existsSync } from "node:fs";
import { Config } from "@remotion/cli/config";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);

// En la nube se usa el Chrome ya instalado; en local Remotion descarga el suyo.
const cloudBrowser = "/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell";
if (existsSync(cloudBrowser)) {
  Config.setBrowserExecutable(cloudBrowser);
}
