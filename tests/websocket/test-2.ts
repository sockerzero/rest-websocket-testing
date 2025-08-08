import WebSocket from "ws";

async function testWebSocketStream(): Promise<void> {
  return new Promise((resolve) => {
    const streamUrl = 'wss://vd1.wmspanel.com/video_demo_without_ads/stream';
    const socket = new WebSocket(streamUrl, 'sldp.softvelum.com');

    let playCommandTime: number | null = null;
    let lastPacketTime: number | null = null;
    let timer: NodeJS.Timeout;
    const timeout = 5000;

    console.log('Connecting to WebSocket...');

    // Connection opened
    socket.on('open', () => {
      console.log('WebSocket connected');
      
      // Send play command for video stream
      const playCommand = {
        command: "Play",
        streams: [
          {
            type: "video",
            offset: "1000",
            steady: true,
            stream: "video_ads/stream",
            sn: 0
          },
          {
            type: "audio", 
            offset: "1000",
            steady: true,
            stream: "video_ads/stream",
            sn: 1
          }
        ]
      };
      socket.send(JSON.stringify(playCommand));
      playCommandTime = Date.now();
    });

    // Handle incoming messages
    socket.on('message', (data: WebSocket.Data) => {
      const now = Date.now();

      if (typeof data !== 'string') {
        // Monitor packet delays
        if (playCommandTime && !lastPacketTime) {
          // First packet received
          const delay = now - playCommandTime;
          if (delay >= 1000) {
            console.warn(`First packet delay: ${delay} ms`);
          } else {
            console.log(`First packet: ${delay} ms`);
          }
        } else if (lastPacketTime && (now - lastPacketTime) >= 1000) {
          // Packet delay detected
          const delay = now - lastPacketTime;
          console.warn(`Packet delay: ${delay} ms`);
        }
        
        // Log all packets
        console.log(`Packet received: ${data.toString().length} bytes`);
        lastPacketTime = now;
      } else {
        try {
          const msg = JSON.parse(data);
          console.log(`Control message: ${msg.command || '[no command]'}`);
        } catch {
          console.warn('Unexpected message format:', data);
        }
      }
    });

    // Handle errors
    socket.on('error', (err) => {
      clearTimeout(timer);
      console.error('WebSocket error:', err.message);
      resolve();
    });

    // Handle connection close
    socket.on('close', (code) => {
      clearTimeout(timer);
      console.log(`Close socket after running ${timeout}s with code ${code}`);
      resolve();
    });

    // Set timeout
    timer = setTimeout(() => {
      console.log(`Will close the socket after running ${timeout}s`);
      socket.close();
    }, timeout);
  });
}

if (require.main === module) {
  testWebSocketStream();
}

export { testWebSocketStream };
