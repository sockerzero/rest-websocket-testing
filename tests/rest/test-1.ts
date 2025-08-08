import axios from "axios";
import * as fs from "fs";
import path from "path";

async function testCreateTokenAPI() {
  const testData = JSON.parse(fs.readFileSync(path.join(__dirname, "../../data/test-1-data.json"), "utf-8"));
  const url = "https://restful-booker.herokuapp.com/auth";
  
  let passed = 0, failed = 0;
  
  for (const test of testData) {
    try {
      const response = await axios({
        method: test.method,
        url,
        data: test.payload,
        headers: test.headers || { "Content-Type": "application/json" },
        validateStatus: () => true
      });

      const statusMatch = response.status === test.expectedStatus;
      
      let keyMatch = true;
      if (test.expectedKey === "token") {
        keyMatch = response.data?.token && 
                   typeof response.data.token === "string" && 
                   response.data.token.length > 0;
      } else if (test.expectedKey === "reason") {
        keyMatch = !test.expectedMessage || 
                   response.data?.reason === test.expectedMessage;
      }
      
      const success = statusMatch && keyMatch;

      if (success) {
        passed++;
        console.log(`PASS ${test.id}: ${test.description}`);
      } else {
        failed++;
        console.log(`FAIL ${test.id}: ${test.description} (${response.status})`);
      }
    } catch (error: any) {
      failed++;
      console.log(`FAIL ${test.id}: ${test.description} (Error: ${error.message})`);
    }
  }

  console.log(`\nResults: ${passed} passed, ${failed} failed\n`);
}

if (require.main === module) {
  testCreateTokenAPI();
}

export { testCreateTokenAPI }; 