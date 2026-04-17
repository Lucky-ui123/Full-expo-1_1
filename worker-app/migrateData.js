const fs = require('fs');
const path = require('path');

// 1. Update mockData.js
const mockDataPath = path.join(__dirname, 'src/data/mockData.js');
let mockData = fs.readFileSync(mockDataPath, 'utf8');

const newMockJobs = `export const MOCK_JOBS = [
  {
    id: 1,
    role: "Waiter",
    location: "Hyderabad",
    time: "6 PM - 12 AM",
    pay: 1200,
    status: "new"
  },
  {
    id: 2,
    role: "Chef",
    location: "Kondapur",
    time: "10 AM - 4 PM",
    pay: 1500,
    status: "new"
  },
  {
    id: 3,
    role: "Cleaner",
    location: "Madhapur",
    time: "8 AM - 12 PM",
    pay: 600,
    status: "completed",
    instructions: "Deep clean required"
  }
];`;

mockData = mockData.replace(/export const MOCK_JOBS = \[[\s\S]*?\];/, newMockJobs);
fs.writeFileSync(mockDataPath, mockData);

// 2. Update JobContext.js
const jobCtxPath = path.join(__dirname, 'src/context/JobContext.js');
let jobCtx = fs.readFileSync(jobCtxPath, 'utf8');
jobCtx = jobCtx.replace(/status === 'pending'/g, "status === 'new'");
jobCtx = jobCtx.replace(/completedJob\.paymentAmount/g, "completedJob.pay");
fs.writeFileSync(jobCtxPath, jobCtx);

// 3. Update screens manually by doing global search-and-replace for paymentAmount -> pay
const screensDir = path.join(__dirname, 'src/screens');
const files = fs.readdirSync(screensDir);
for (const file of files) {
  if (file.endsWith('.js')) {
    const fullPath = path.join(screensDir, file);
    let content = fs.readFileSync(fullPath, 'utf8');
    
    // Replace property names
    content = content.replace(/\.paymentAmount/g, '.pay');
    
    // Replace UI Date formats
    content = content.replace(/{job\.date}( \S )?{job\.time}/g, '{job.time}');
    content = content.replace(/{job\.date} at {job\.time}/g, '{job.time}');
    content = content.replace(/{activeJob\.date}( \S )?{activeJob\.time}/g, '{activeJob.time}');
    
    fs.writeFileSync(fullPath, content);
  }
}

console.log("Migration complete!");
