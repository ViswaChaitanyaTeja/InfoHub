import { useState } from "react";
import axios from "axios";

export default function Convert() {
  const [amount, setAmount] = useState(100);
  const [data, setData] = useState(null);

  const convert = async () => {
    const res = await axios.post("http://localhost:5000/api/convert", { amount });
    setData(res.data.data);
  };

  return (
    <div>
      <h3>Currency Converter</h3>
      <input type="number" value={amount} onChange={e => setAmount(e.target.value)} />
      <button onClick={convert}>Convert</button>
      {data && (
  <p className="result">USD: ${data.USD} — EUR: €{data.EUR}</p>
)}

    </div>
  );
}
