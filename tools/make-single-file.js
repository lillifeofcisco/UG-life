// Builds one self-contained HTML file from index.html, css/ and js/.
// Usage: node tools/make-single-file.js [output.html]   (default: legon-life-single.html)
// You only need this to share the game as a single file. To play, just open index.html.
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..');
const out=process.argv[2]||path.join(root,'legon-life-single.html');
let html=fs.readFileSync(path.join(root,'index.html'),'utf8');
html=html.replace(/<link rel="stylesheet" href="([^"]+)">/g,(m,f)=>'<style>\n'+fs.readFileSync(path.join(root,f),'utf8')+'</style>');
html=html.replace(/<script src="(js\/[^"]+)"><\/script>/g,(m,f)=>'<script>\n'+fs.readFileSync(path.join(root,f),'utf8').replace(/<\/script/gi,'<\\/script')+'</script>');
html=html.replace(/<!-- The game code is split[^\n]*-->\n/,'');
fs.writeFileSync(out,html);
console.log('Wrote '+out+' ('+html.length+' bytes)');
