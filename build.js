const fs = require('fs');
const path = require('path');
const { minify: minifyCSS } = require('cssnano');
const postcss = require('postcss');
const { minify: minifyJS } = require('terser');

// Build klasörü oluştur
const buildDir = path.join(__dirname, 'dist');
if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir, { recursive: true });
}

// CSS minify fonksiyonu
async function minifyCSSFile(inputPath, outputPath) {
  try {
    const css = fs.readFileSync(inputPath, 'utf8');
    const result = await postcss([minifyCSS]).process(css, { from: inputPath });
    
    fs.writeFileSync(outputPath, result.css, 'utf8');
    const originalSize = (fs.statSync(inputPath).size / 1024).toFixed(2);
    const minifiedSize = (fs.statSync(outputPath).size / 1024).toFixed(2);
    const savings = ((1 - fs.statSync(outputPath).size / fs.statSync(inputPath).size) * 100).toFixed(1);
    
    console.log(`✓ CSS minified: ${path.basename(inputPath)}`);
    console.log(`  Original: ${originalSize} KB → Minified: ${minifiedSize} KB (${savings}% smaller)`);
  } catch (error) {
    console.error(`✗ CSS minify error for ${inputPath}:`, error.message);
    throw error;
  }
}

// JS minify fonksiyonu
async function minifyJSFile(inputPath, outputPath) {
  try {
    const js = fs.readFileSync(inputPath, 'utf8');
    const result = await minifyJS(js, {
      compress: {
        drop_console: false,
        drop_debugger: true,
        pure_funcs: ['console.debug']
      },
      format: {
        comments: false
      }
    });
    
    if (result.error) {
      throw result.error;
    }
    
    fs.writeFileSync(outputPath, result.code, 'utf8');
    const originalSize = (fs.statSync(inputPath).size / 1024).toFixed(2);
    const minifiedSize = (fs.statSync(outputPath).size / 1024).toFixed(2);
    const savings = ((1 - fs.statSync(outputPath).size / fs.statSync(inputPath).size) * 100).toFixed(1);
    
    console.log(`✓ JS minified: ${path.basename(inputPath)}`);
    console.log(`  Original: ${originalSize} KB → Minified: ${minifiedSize} KB (${savings}% smaller)`);
  } catch (error) {
    console.error(`✗ JS minify error for ${inputPath}:`, error.message);
    throw error;
  }
}

// Ana build fonksiyonu
async function build() {
  const args = process.argv.slice(2);
  const cssOnly = args.includes('--css-only');
  const jsOnly = args.includes('--js-only');
  
  console.log('🚀 Build başlatılıyor...\n');
  
  try {
    // CSS minify
    if (!jsOnly) {
      const cssInput = path.join(__dirname, 'styles.css');
      const cssOutput = path.join(buildDir, 'styles.min.css');
      
      if (fs.existsSync(cssInput)) {
        await minifyCSSFile(cssInput, cssOutput);
      } else {
        console.warn(`⚠ CSS dosyası bulunamadı: ${cssInput}`);
      }
    }
    
    // JS minify
    if (!cssOnly) {
      const jsInput = path.join(__dirname, 'scripts.js');
      const jsOutput = path.join(buildDir, 'scripts.min.js');
      
      if (fs.existsSync(jsInput)) {
        await minifyJSFile(jsInput, jsOutput);
      } else {
        console.warn(`⚠ JS dosyası bulunamadı: ${jsInput}`);
      }
    }
    
    console.log('\n✅ Build tamamlandı!');
    console.log(`📦 Çıktı klasörü: ${buildDir}`);
  } catch (error) {
    console.error('\n❌ Build hatası:', error.message);
    process.exit(1);
  }
}

// Build'i çalıştır
build();

