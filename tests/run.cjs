// Runs every test file in tests/ (any *.cjs here except this one; helpers live in tests/lib/).
// Each file runs in its own Node process from the repo folder, one at a time, and the
// runner exits non-zero if any fail. No packages needed.
//
//   node tests/run.cjs                 all tests
//   node tests/run.cjs student phone   only files whose name contains "student" or "phone"
//   node tests/run.cjs --quick         skip the slow ones (the 60-second campus traffic sim)
//   node tests/run.cjs --list          list the files it would run
//
// A test that needs Playwright (a browser) is reported as skipped, not failed, when
// Playwright isn't installed. Install it with: npm install --no-save playwright && npx playwright install chromium
const {spawnSync}=require('node:child_process');
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const SLOW=['campus.test.cjs'];

const args=process.argv.slice(2);
const quick=args.includes('--quick'),list=args.includes('--list');
const filters=args.filter(a=>!a.startsWith('--'));
let files=fs.readdirSync(__dirname).filter(f=>f.endsWith('.cjs')&&f!=='run.cjs').sort();
if(filters.length)files=files.filter(f=>filters.some(q=>f.includes(q)));
if(quick)files=files.filter(f=>!SLOW.includes(f));
if(list){console.log(files.join('\n'));process.exit(0)}
if(!files.length){console.error('No test files match '+filters.join(', '));process.exit(1)}

const results=[];
for(const f of files){
 const t0=Date.now();
 process.stdout.write(f.padEnd(28)+' ');
 const r=spawnSync(process.execPath,[path.join('tests',f)],{cwd:root,encoding:'utf8',env:{...process.env,NODE_TEST_CONTEXT:undefined},maxBuffer:64*1024*1024});
 const secs=((Date.now()-t0)/1000).toFixed(1)+'s';
 const out=(r.stdout||'')+(r.stderr||'');
 let status=r.status===0?'pass':'FAIL';
 if(status==='FAIL'&&/Cannot find module 'playwright'/.test(out))status='skip';
 const counts=out.match(/^# pass (\d+)\n# fail (\d+)/m);
 console.log(status.padEnd(5)+secs.padStart(7)+(counts?'  '+counts[1]+' passed, '+counts[2]+' failed':'')+(status==='skip'?'  (needs Playwright)':''));
 if(status==='FAIL')console.log(out.split('\n').map(l=>'    '+l).join('\n'));
 results.push(status);
}
const n=s=>results.filter(x=>x===s).length;
console.log('\n'+n('pass')+' passed, '+n('FAIL')+' failed'+(n('skip')?', '+n('skip')+' skipped':'')+' ('+results.length+' files)');
process.exit(n('FAIL')?1:0);
