// Optional. Run with sharp installed to regenerate the checked-in responsive assets.
const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const { photos } = await import('./photos.mjs');
  const out = path.join(__dirname, 'images');
  fs.mkdirSync(out, {recursive:true});
  const sizes = {};
  for (const [name, [file]] of Object.entries(photos)) {
    const input = sharp(path.join(__dirname, '../public',file)).rotate();
    const max = name.startsWith('course') ? 440 : name === 'bulletin' ? 540 : ['aerial','tree','women','festival','plans','map'].includes(name) ? 1600 : 1160;
    const {width,height} = await input.clone().resize({width:max,withoutEnlargement:true})
      .webp({quality:name==='aerial'?82:78}).toFile(path.join(out,name+'.webp'));
    sizes[name] = [width,height];
    if (width>740) await input.clone().resize(640).webp({quality:76}).toFile(path.join(out,name+'-sm.webp'));
  }
  await sharp(path.join(__dirname,'../public/hero1_new.jpeg')).resize(1200,630).jpeg({quality:80}).toFile(path.join(out,'share.jpg'));
  fs.writeFileSync(path.join(__dirname,'sizes.json'), JSON.stringify(sizes,null,2)+'\n');
})();
