const fs = require('fs');
const path = require('path');

console.log('========================================');
console.log('   昆虫识别图鉴 - 测试套件');
console.log('========================================\n');

const testDir = __dirname;
const testFiles = fs.readdirSync(testDir).filter(file => 
  file.endsWith('.test.js')
);

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;
const failedDetails = [];

function runTest(file) {
  console.log(`\n📁 运行测试文件: ${file}`);
  console.log('-'.repeat(50));
  
  const modulePath = path.join(testDir, file);
  delete require.cache[require.resolve(modulePath)];
  const testModule = require(modulePath);
  
  if (typeof testModule.run !== 'function') {
    console.log(`⚠️  测试文件 ${file} 没有 run 函数，跳过`);
    return;
  }
  
  const result = testModule.run();
  
  result.tests.forEach(test => {
    totalTests++;
    if (test.passed) {
      passedTests++;
      console.log(`✅ ${test.name}`);
    } else {
      failedTests++;
      console.log(`❌ ${test.name}`);
      console.log(`   错误: ${test.error}`);
      failedDetails.push({
        file: file,
        test: test.name,
        error: test.error
      });
    }
  });
}

testFiles.forEach(file => runTest(file));

console.log('\n' + '='.repeat(50));
console.log('📊 测试结果汇总');
console.log('='.repeat(50));
console.log(`总测试数: ${totalTests}`);
console.log(`✅ 通过: ${passedTests}`);
console.log(`❌ 失败: ${failedTests}`);

if (failedTests > 0) {
  console.log('\n📝 失败详情:');
  failedDetails.forEach((detail, index) => {
    console.log(`\n${index + 1}. [${detail.file}] ${detail.test}`);
    console.log(`   ${detail.error}`);
  });
  process.exit(1);
} else {
  console.log('\n🎉 所有测试通过！');
  process.exit(0);
}
