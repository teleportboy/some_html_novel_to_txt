const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

// Папка с HTML файлами
const inputFolder = './html_files';
// Папка для TXT файлов
const outputFolder = './txt_files';

// Создаём папку для результатов
if (!fs.existsSync(outputFolder)) {
    fs.mkdirSync(outputFolder);
}

// Получаем все HTML файлы
const htmlFiles = fs.readdirSync(inputFolder).filter(f => f.endsWith('.html') || f.endsWith('.xhtml'));

console.log(`Найдено файлов: ${htmlFiles.length}`);

htmlFiles.forEach((filename, index) => {
    const htmlPath = path.join(inputFolder, filename);
    const html = fs.readFileSync(htmlPath, 'utf-8');

    const dom = new JSDOM(html);
    const doc = dom.window.document;
    
    const title = doc.querySelector('h1')?.textContent.trim() || 'Без названия';
    
    const paragraphs = Array.from(doc.querySelectorAll('p'))
        .map(p => p.textContent.trim())
        .filter(t => t.length > 0);

    if (paragraphs.length > 0 && paragraphs[0].startsWith('Глава ')) {
        paragraphs.shift();
    }
    
    const text = paragraphs.join('\n\n').trim();
    

    const safeName = title
        .replace(/[<>:"/\\|?*]/g, '') // убираем запрещённые символы для имён файлов
        .replace(/\s+/g, ' ') // множественные пробелы в один
        .trim()
        .substring(0, 200); // ограничение длины имени файла
    
    const txtFilename = safeName + '.txt';
    const txtPath = path.join(outputFolder, txtFilename);
    
    fs.writeFileSync(txtPath, text, 'utf-8');
    
    console.log(`[${index + 1}/${htmlFiles.length}] ${filename} → ${txtFilename}`);
});

console.log('\nГотово! Все файлы сконвертированы.');