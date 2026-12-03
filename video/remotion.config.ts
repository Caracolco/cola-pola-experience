/**
 * Configuración de render del spot Cola & Pola × PRISA Media.
 * El navegador que Remotion descarga por defecto (remotion.media) no es accesible desde el
 * entorno de producción usado; se usa el chrome-headless-shell de Playwright ya instalado.
 * En otra máquina con acceso normal a internet puedes borrar setBrowserExecutable.
 */
import { Config } from "@remotion/cli/config";
import fs from "node:fs";

Config.setRspack(true);
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);
Config.setOverwriteOutput(true);
Config.setDefaultPremountInSeconds(2);
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setAudioCodec("aac");
Config.setAudioBitrate("192k");

const PW_SHELL = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (fs.existsSync(PW_SHELL)) {
  Config.setBrowserExecutable(PW_SHELL);
}
