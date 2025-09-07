// src/Calculator.jsx
import { useState } from "react";

export default function Calculator() {
  const [num1, setNum1] = useState("");
  const [num2, setNum2] = useState("");
  const [operation, setOperation] = useState("add");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const getSymbol = (op) => {
    switch (op) {
      case "add": return "+";
      case "subtract": return "-";
      case "multiply": return "*";
      case "divide": return "/";
      default: return "+";
    }
  };

  const computeLocally = (op, a, b) => {
    if (op === "divide" && b === 0) return "Error: Division by zero";
    switch (op) {
      case "add": return a + b;
      case "subtract": return a - b;
      case "multiply": return a * b;
      case "divide": return a / b;
      default: return "Unknown op";
    }
  };

  const handleCalculate = async () => {
    setError("");
    setResult(null);

    if (num1 === "" || num2 === "") {
      setError("Please enter both numbers");
      return;
    }

    const n1 = Number(num1);
    const n2 = Number(num2);
    if (Number.isNaN(n1) || Number.isNaN(n2)) {
      setError("Invalid number input");
      return;
    }

    const symbol = getSymbol(operation);
    const expr = `${n1}${symbol}${n2}`;
    const url = `https://api.mathjs.org/v4/?expr=${encodeURIComponent(expr)}`;

    setLoading(true);
    try {
      const res = await fetch(url);
      const bodyText = await res.text(); // mathjs returns plain text
      if (!res.ok) {
        // show helpful error with status + body, then fallback to local compute
        setError(`API returned ${res.status}: ${bodyText || "no message"}`);
        setResult(computeLocally(operation, n1, n2));
        return;
      }
      setResult(bodyText);
    } catch (err) {
      // network or CORS issues end up here
      setError(`Network/CORS error: ${err.message}`);
      setResult(computeLocally(operation, n1, n2));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 420, margin: "auto" }}>
      <h2>HTTP Microservice Calculator</h2>

      <input
        type="number"
        placeholder="First number"
        value={num1}
        onChange={(e) => setNum1(e.target.value)}
        style={{ width: "100%", marginBottom: 8 }}
      />

      <input
        type="number"
        placeholder="Second number"
        value={num2}
        onChange={(e) => setNum2(e.target.value)}
        style={{ width: "100%", marginBottom: 8 }}
      />

      <select value={operation} onChange={(e) => setOperation(e.target.value)} style={{ width: "100%", marginBottom: 8 }}>
        <option value="add">Add (+)</option>
        <option value="subtract">Subtract (-)</option>
        <option value="multiply">Multiply (*)</option>
        <option value="divide">Divide (/)</option>
      </select>

      <button onClick={handleCalculate} disabled={loading} style={{ width: "100%", padding: 8 }}>
        {loading ? "Calculating..." : "Calculate (calls API)"}
      </button>

      {error && <p style={{ color: "crimson", marginTop: 12 }}>{error}</p>}
      {result !== null && <h3 style={{ marginTop: 12 }}>Result: {result}</h3>}
    </div>
  );
}
