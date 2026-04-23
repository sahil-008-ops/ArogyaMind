async function testChat() {
  const res = await fetch("http://localhost:3000/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messages: [{ role: "user", content: "Hello, I'm feeling a bit anxious today." }],
      userId: "test-user",
      sessionId: "test-session"
    })
  });
  
  if (!res.ok) {
    console.log("Error:", res.status, res.statusText);
    return;
  }
  
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let result = "";
  
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    result += decoder.decode(value);
  }
  
  console.log("Response:", result.slice(0, 500) + "...");
}

testChat();
