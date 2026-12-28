#!/usr/bin/env node
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const projectRoot=fileURLToPath(new URL('../../../../',import.meta.url));
const root=existsSync(path.join(projectRoot,'scripts/build-learning-courses.mjs'))?projectRoot:fileURLToPath(new URL('../project-support/',import.meta.url));
const check=process.argv.includes('--check');
for(const script of [...(check?[]:['build-learning-courses.mjs']),'verify-learning-courses.mjs','verify-immersive-media.mjs']){
 execFileSync(process.execPath,[path.join(root,'scripts',script)],{cwd:root,stdio:'inherit'});
}
console.log('Media assets and content parity verified. Complete the browser review in SKILL.md before declaring visual acceptance.');
