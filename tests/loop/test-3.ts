import { testCreateTokenAPI } from '../rest/test-1';
import { testWebSocketStream } from '../websocket/test-2';

async function loopTestOneAndTestTwo() {
  let loop = 1;
  
  while (true) {
    console.log(`Loop: ${loop} \n`);
    
    try {
      console.log('Running Test 1: Create Token');
      await testCreateTokenAPI();
      
      console.log('Running Test 2: WebSocket');
      await testWebSocketStream();
      
    } catch (error) {
      console.error(`Loop ${loop} failed:`, error);
    }
    
    loop++;
    
    console.log('Waiting 5 seconds...');
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
}

if (require.main === module) {
  loopTestOneAndTestTwo();
}

export { loopTestOneAndTestTwo };
