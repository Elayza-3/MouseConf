const HID = require('node-hid');

const devices = HID.devices();

devices.forEach(device => {
    console.log('---');
    console.log('Производитель:', device.manufacturer);
    console.log('Продукт:', device.product);
    console.log('VID/PID:', device.vendorId, '/', device.productId);
    console.log('Путь:', device.path);
});

const mice = devices.filter(d => d.usagePage === 1 && d.usage === 2);
console.log('\nНайдено мышей:', mice.length);
mice.forEach(mouse => {
    console.log('-', mouse.product, `(${mouse.vendorId}:${mouse.productId})`);
});