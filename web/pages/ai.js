import { useState } from "react";

export default function AI() {
  async function ask() {
    const res = await fetch("http://localhost:8000/ai/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "Is my heart rate normal?" })
    });
    const data = await res.json();
    alert(data.answer);
  }

  return <button onClick={ask}>Ask AI</button>;
}
