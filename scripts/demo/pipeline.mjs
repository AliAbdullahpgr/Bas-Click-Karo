import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import {resolve} from 'node:path';

const root = resolve(import.meta.dirname, '..', '..');
await mkdir(resolve(root, 'demo', 'output'), {recursive: true});

const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const steps = [
  ['run', 'demo:voice'],
  ['run', 'build'],
  ['run', 'demo:capture'],
  ['run', 'demo:render'],
  ['run', 'demo:review'],
];

for (const args of steps) {
  console.log(`\n> npm ${args.join(' ')}`);
  await new Promise((resolveStep, rejectStep) => {
    const child = spawn(npmCommand, args, {cwd: root, stdio: 'inherit'});
    child.on('error', rejectStep);
    child.on('exit', (code) => code === 0 ? resolveStep() : rejectStep(new Error(`npm ${args.join(' ')} exited with ${code}`)));
  });
}

console.log('\nDemo video complete: demo/output/bas-click-karo-english.mp4');
