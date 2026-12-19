// Run with Node.js from the project folder. No package install required.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const page=read('index.html').replace('<link rel="stylesheet" href="css/style.css">',()=>'<style>\n'+read('css/style.css')+'\n</style>').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
 const license=file.startsWith('vendor/')?'/*\n'+read('vendor/THREE-LICENSE.txt')+'\n*/\n':'';
 return '<script>\n'+license+read(file).replace(/<\/script/g,'<\\/script')+'\n</script>';
});
fs.writeFileSync(path.join(root,'Legon-Life.html'),page);
