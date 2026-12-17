// Keep the four URL paths distinct while sharing site assets without filesystem symlinks.
import {mkdir,readFile,writeFile,copyFile,cp} from 'node:fs/promises';
const src=new URL('../report-preview/',import.meta.url);
const dest=new URL('../.pages-dist/report-preview/',import.meta.url);
await mkdir(dest,{recursive:true});
await copyFile(new URL('compare.html',src),new URL('compare.html',dest));
await cp(new URL('marks/',src),new URL('marks/',dest),{recursive:true});
await copyFile(new URL('variant-c/lesson.wav',src),new URL('lesson.wav',dest));
const groups={
  '':['growth.js','report.js','report.css'],
  'variant-b/':['variant.js','variant.css'],
  'variant-c/':['c.js','c.css'],
  'variant-d/':['d.js','d.css','lecture.js','notes.js','lab.js','captions.js','growth-d.js','report-d.js']
};
for(const [dir,files] of Object.entries(groups)){
  const base=dir?'../../':'../';
  await mkdir(new URL(dir,dest),{recursive:true});
  const html=(await readFile(new URL(dir+'learn.html',src),'utf8'))
    .replace('<head>',`<head><base href="${base}">`)
    .replace(/(src|href)="([\w-]+\.(?:css|js))(?=[?"])/g,'$1="report-preview/$2');
  await writeFile(new URL(dir+'learn.html',dest),html);
  for(const file of files){
    const content=(await readFile(new URL(dir+file,src),'utf8'))
      .replaceAll("'marks/","'report-preview/marks/")
      .replaceAll("'lesson.wav'","'report-preview/lesson.wav'");
    await writeFile(new URL(file,dest),file.endsWith('.css')?content.replaceAll('assets/','../assets/'):content);
  }
}
