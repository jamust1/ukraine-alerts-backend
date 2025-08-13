// api/alerts.js
// This file goes in your Vercel project's api folder

export default async function handler(req, res) {
  // Enable CORS for your app
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Your API token (keep this secret!)
  const API_TOKEN = '976b919e973f375f003ec2dffa5b72f82b4676ebab2203';
  
  try {
    // Get the endpoint from query params
    const { endpoint } = req.query;
    
    let apiUrl;
    
    // Route to appropriate API endpoint
    switch(endpoint) {
      case 'active':
        apiUrl = `https://api.alerts.in.ua/v1/alerts/active.json?token=${API_TOKEN}`;
        break;
      case 'iot':
        apiUrl = `https://api.alerts.in.ua/v1/iot/active_air_raid_alerts_by_oblast.json?token=${API_TOKEN}`;
        break;
      default:
        // Default to IoT endpoint (more efficient)
        apiUrl = `https://api.alerts.in.ua/v1/iot/active_air_raid_alerts_by_oblast.json?token=${API_TOKEN}`;
    }
    
    // Fetch from the real API
    const response = await fetch(apiUrl, {
      headers: {
        'Accept': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`API responded with status: ${response.status}`);
    }
    
    // Get the data
    const data = await response.text();
    
    // For IoT endpoint, parse the status string
    if (endpoint === 'iot' || !endpoint) {
      const statusString = data.replace(/"/g, '');
      
      // Oblast order from API documentation
      const oblastOrder = [
        "29", // Crimea
        "8",  // Volyn
        "4",  // Vinnytsia
        "9",  // Dnipropetrovsk
        "28", // Donetsk
        "10", // Zhytomyr
        "11", // Zakarpattia
        "12", // Zaporizhzhia
        "13", // Ivano-Frankivsk
        "31", // Kyiv City
        "14", // Kyiv Oblast
        "15", // Kirovohrad
        "16", // Luhansk
        "27", // Lviv
        "17", // Mykolaiv
        "18", // Odesa
        "19", // Poltava
        "5",  // Rivne
        "30", // Sevastopol
        "20", // Sumy
        "21", // Ternopil
        "22", // Kharkiv
        "23", // Kherson
        "3",  // Khmelnytskyi
        "24", // Cherkasy
        "26", // Chernivtsi
        "25"  // Chernihiv
      ];
      
      // Convert to more usable format
      const alertStatus = {};
      for (let i = 0; i < statusString.length && i < oblastOrder.length; i++) {
        alertStatus[oblastOrder[i]] = statusString[i];
      }
      
      // Return formatted data
      res.status(200).json({
        success: true,
        timestamp: new Date().toISOString(),
        data: alertStatus,
        raw: statusString
      });
    } else {
      // For active alerts endpoint, return as-is
      res.status(200).json(JSON.parse(data));
    }
    
  } catch (error) {
    console.error('Error fetching alerts:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch alerts',
      message: error.message
    });
  }
}

// package.json
// Create this file in your project root
/*
{
  "name": "ukraine-alerts-backend",
  "version": "1.0.0",
  "description": "Backend proxy for Ukraine air raid alerts",
  "scripts": {
    "dev": "vercel dev",
    "deploy": "vercel --prod"
  },
  "devDependencies": {
    "vercel": "latest"
  }
}
*/

// vercel.json
// Optional configuration file for Vercel
/*
{
  "functions": {
    "api/alerts.js": {
      "maxDuration": 10
    }
  },
  "headers": [
    {
      "source": "/api/(.*)",
      "headers": [
        { "key": "Access-Control-Allow-Origin", "value": "*" },
        { "key": "Access-Control-Allow-Methods", "value": "GET,OPTIONS" },
        { "key": "Access-Control-Allow-Headers", "value": "Content-Type" }
      ]
    }
  ]
}
*/
