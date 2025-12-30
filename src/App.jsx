import React, { useState } from "react";
import ChatMessage from "./ChatMessage";
import "./index.css";


export default function App() {
const [messages, setMessages] = useState([
{
text: "Hello! I am your AI Healthcare Assistant. I can speak and listen. How can I help you today?",
sender: "bot",
},
]);


const [input, setInput] = useState("");
const [listening, setListening] = useState(false);


// 🔐 Add your real AI key here
const OPENAI_API_KEY = "sk-xxxxxxxxxxxxxxxx"; // keep private, do not commit// 🎤 Voice recognition
const startListening = () => {
const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
if (!SpeechRecognition) {
alert("Speech recognition not supported in this browser");
return;
}


const recognition = new SpeechRecognition();
recognition.lang = "en-US";
recognition.continuous = false;


recognition.start();
setListening(true);


recognition.onresult = (e) => {
const text = e.results[0][0].transcript;
setInput(text);
handleSend(text);
};
recognition.onerror = () => setListening(false);
recognition.onend = () => setListening(false);
};


// 🔊 Voice output
const speak = (text) => {
const utter = new SpeechSynthesisUtterance(text);
utter.lang = "en-US";
window.speechSynthesis.speak(utter);
};


const handleSend = async (forcedInput) => {
const content = forcedInput !== undefined ? forcedInput : input;
if (!content.trim()) return;


const userMessage = { text: content, sender: "user" };
setMessages((prev) => [...prev, userMessage]);
setInput("");


await getAIResponse(content);
};
// 🤖 Real AI API call (health-safe)
const getAIResponse = async (prompt) => {
try {
const safetyIntro =
"You are a cautious healthcare information assistant. Provide general wellness information only. Do not diagnose or prescribe. Always encourage seeing a doctor for medical concerns and emergency services for severe symptoms.";


const res = await fetch("https://api.openai.com/v1/chat/completions", {
method: "POST",
headers: {
"Content-Type": "application/json",
Authorization: `Bearer ${OPENAI_API_KEY}`,
},
body: JSON.stringify({
model: "gpt-4o-mini",
messages: [
{ role: "system", content: safetyIntro },
{ role: "user", content: prompt },
],
max_tokens: 200,
temperature: 0.4,
}),
});
const data = await res.json();
let reply =
data?.choices?.[0]?.message?.content ||
"Sorry, I couldn't process that. Please try again.";


// speak reply
speak(reply);


const botMsg = { text: reply, sender: "bot" };
setMessages((prev) => [...prev, botMsg]);
} catch (e) {
const err = {
text: "Network/API error. Please check your internet connection or API key.",
sender: "bot",
};
setMessages((prev) => [...prev, err]);
}
};
return (
<div className="chat-container">
<h2 className="header">AI Healthcare Chatbot</h2>


<div className="messages-box">
{messages.map((m, i) => (
<ChatMessage key={i} text={m.text} sender={m.sender} />
))}
</div>


<div className="input-area">
<input
type="text"
value={input}
placeholder="Type or use microphone..."
onChange={(e) => setInput(e.target.value)}
onKeyDown={(e) => e.key === "Enter" && handleSend()}
/>
<button onClick={() => handleSend()}>Send</button>
<button onClick={startListening}>{listening ? "Listening..." : "🎤 Speak"}</button>
</div>
</div>
);
}