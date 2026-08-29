/*
 * ============================================================
 * FILE: store.mjs
 * PURPOSE: Loads, validates, and persists Wi-Fi Dead-Zone Mapper records in local JSON or SQLite storage.
 * ============================================================
 */

import { mkdir,readFile,writeFile } from "node:fs/promises";
import { dirname,resolve } from "node:path";
import { validateSurvey } from "./model.mjs";

export async function saveSurvey(file,survey){const target=resolve(file);await mkdir(dirname(target),{recursive:true});await writeFile(target,`${JSON.stringify(survey,null,2)}\n`);return target;}
export async function loadSurvey(file){return validateSurvey(JSON.parse(await readFile(resolve(file),"utf8")));}
