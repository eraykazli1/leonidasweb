const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const imagesDir = path.join(__dirname, 'resimlerim');
const quality = 70; // %70 kalite

async function compressImage(filePath) {
  let tempPath = null;
  try {
    const stats = fs.statSync(filePath);
    const originalSize = stats.size;
    
    // Görseli buffer'a oku (böylece Sharp dosya kilidini hemen serbest bırakır)
    const inputBuffer = fs.readFileSync(filePath);
    
    // Buffer'dan metadata al
    const image = sharp(inputBuffer);
    const metadata = await image.metadata();
    
    // Geçici dosya adı oluştur (farklı bir uzantı ile)
    tempPath = filePath.replace(/\.webp$/i, '.compressed.tmp');
    
    // Buffer'dan sıkıştırılmış görseli oluştur ve geçici dosyaya yaz
    const compressedBuffer = await image
      .webp({ quality: quality })
      .toBuffer();
    
    // Geçici dosyaya yaz
    fs.writeFileSync(tempPath, compressedBuffer);
    
    // Sharp instance'ını kapat (artık gerekli değil)
    image.destroy();
    
    // Kısa bir bekleme (Windows dosya sistemi için)
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Orijinal dosyayı sil ve geçici dosyayı yeniden adlandır
    // Retry mekanizması ile
    let retries = 10;
    let success = false;
    
    while (retries > 0 && !success) {
      try {
        // Orijinal dosyayı sil
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
        // Geçici dosyayı orijinal adına taşı
        fs.renameSync(tempPath, filePath);
        tempPath = null; // Başarılı oldu, temizleme gerekmez
        success = true;
      } catch (error) {
        retries--;
        if (retries === 0) {
          throw error;
        }
        // Bekle ve tekrar dene
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
    
    const newStats = fs.statSync(filePath);
    const newSize = newStats.size;
    const saved = originalSize - newSize;
    const savedPercent = ((saved / originalSize) * 100).toFixed(2);
    
    return {
      file: path.basename(filePath),
      originalSize,
      newSize: newStats.size,
      saved,
      savedPercent,
      width: metadata.width,
      height: metadata.height
    };
  } catch (error) {
    // Geçici dosya varsa temizle
    if (tempPath && fs.existsSync(tempPath)) {
      try {
        fs.unlinkSync(tempPath);
      } catch (e) {
        // Geçici dosya silinemezse devam et
      }
    }
    console.error(`\nHata: ${filePath}`);
    console.error(`Detay: ${error.message}`);
    return null;
  }
}

async function compressAllImages() {
  const files = fs.readdirSync(imagesDir);
  const webpFiles = files.filter(file => file.toLowerCase().endsWith('.webp'));
  
  console.log(`\n📸 Toplam ${webpFiles.length} görsel bulundu.\n`);
  console.log('Sıkıştırma başlıyor...\n');
  
  let totalOriginal = 0;
  let totalNew = 0;
  const results = [];
  
  for (let i = 0; i < webpFiles.length; i++) {
    const file = webpFiles[i];
    const filePath = path.join(imagesDir, file);
    const progress = ((i + 1) / webpFiles.length * 100).toFixed(1);
    
    process.stdout.write(`[${progress}%] ${file}... `);
    
    const result = await compressImage(filePath);
    
    if (result) {
      totalOriginal += result.originalSize;
      totalNew += result.newSize;
      results.push(result);
      const savedMB = (result.saved / 1024 / 1024).toFixed(2);
      console.log(`✓ ${result.savedPercent}% küçültüldü (${savedMB} MB tasarruf)`);
    } else {
      console.log('✗ Hata');
    }
  }
  
  console.log('\n' + '='.repeat(60));
  console.log('📊 ÖZET');
  console.log('='.repeat(60));
  console.log(`Toplam görsel: ${webpFiles.length}`);
  console.log(`Orijinal boyut: ${(totalOriginal / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Yeni boyut: ${(totalNew / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Toplam tasarruf: ${((totalOriginal - totalNew) / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Ortalama küçültme: ${(((totalOriginal - totalNew) / totalOriginal) * 100).toFixed(2)}%`);
  console.log('='.repeat(60) + '\n');
}

compressAllImages().catch(console.error);

