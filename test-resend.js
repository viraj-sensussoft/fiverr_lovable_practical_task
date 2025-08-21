// Test script to verify Resend API key
// Replace YOUR_RESEND_API_KEY with your actual key

const RESEND_API_KEY = "<RESEND_API_KEY>"; // Replace this!

async function testResend() {
  try {
    console.log('🧪 Testing Resend API...');
    console.log('🔑 API Key (first 10 chars):', RESEND_API_KEY.substring(0, 10) + '...');
    
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'hello@resend.dev', // Use Resend's test domain
        to: 'viraj.savaliya@sensussoft.org', // Use YOUR email address
        subject: 'Test Email from Resend API',
        html: '<p>This is a test email from Resend API - if you receive this, your API key is working!</p>'
      })
    });

    console.log('📊 Response Status:', response.status);
    console.log('📋 Response Headers:', Object.fromEntries(response.headers.entries()));
    
    if (response.ok) {
      const data = await response.json();
      console.log('✅ Success:', data);
      console.log('🎉 Your Resend API key is working!');
      console.log('📧 Check your email: viraj.savaliya@sensussoft.org');
    } else {
      const errorText = await response.text();
      console.error('❌ Error Response:', errorText);
      
      try {
        const errorJson = JSON.parse(errorText);
        console.error('🔍 Parsed Error:', errorJson);
        
        if (errorJson.error) {
          console.error('💡 Error Message:', errorJson.error);
          
          // Common error messages and solutions
          if (errorJson.error.includes('Unauthorized')) {
            console.error('🚨 Solution: Check your API key - it might be invalid or expired');
          } else if (errorJson.error.includes('domain')) {
            console.error('🚨 Solution: Domain not verified - use hello@resend.dev for testing');
          } else if (errorJson.error.includes('quota')) {
            console.error('🚨 Solution: Check your Resend account limits');
          }
        }
      } catch (e) {
        console.error('📝 Raw Error Text:', errorText);
      }
    }
    
  } catch (error) {
    console.error('💥 Test Failed:', error);
  }
}

// Test with different domains to YOUR email
async function testMultipleDomains() {
  console.log('\n🌐 Testing multiple sending domains to YOUR email...');
  
  const domains = [
    'hello@resend.dev',
    'onboarding@resend.dev',
    'noreply@resend.dev'
  ];
  
  for (const domain of domains) {
    try {
      console.log(`\n📧 Testing with domain: ${domain}`);
      
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: domain,
          to: 'viraj.savaliya@sensussoft.org', // Use YOUR email
          subject: `Test from ${domain}`,
          html: '<p>This is a test email</p>'
        })
      });
      
      if (response.ok) {
        console.log(`✅ ${domain} - SUCCESS!`);
        console.log('📧 Check your email: viraj.savaliya@sensussoft.org');
        break;
      } else {
        const errorText = await response.text();
        console.log(`❌ ${domain} - Failed:`, errorText.substring(0, 100));
      }
    } catch (error) {
      console.log(`💥 ${domain} - Error:`, error.message);
    }
  }
}

// Instructions
console.log('📋 INSTRUCTIONS:');
console.log('1. Your Resend API key is already set');
console.log('2. This test will send emails to: viraj.savaliya@sensussoft.org');
console.log('3. Check your email inbox after running the test\n');

// Run tests
testResend();
setTimeout(testMultipleDomains, 2000); // Test domains after main test
