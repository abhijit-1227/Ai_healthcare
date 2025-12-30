import React from "react";


export default function ChatMessage({ text, sender }) {
return (
<div className={`message ${sender === "user" ? "user" : "bot"}`}>
{text}
</div>
);
}