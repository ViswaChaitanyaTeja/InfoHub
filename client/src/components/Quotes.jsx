import { useState } from "react";
import axios from "axios";

export default function Quotes() {
  const [quote, setQuote] = useState("");

  const fetchQuote = async () => {
    const res = await axios.get("http://localhost:5000/api/quote");
    setQuote(res.data.data.quote);
  };

  return (
    <div>
      <h3>Motivational Quote</h3>
      <button onClick={fetchQuote}>Get Quote</button>
      <p>{quote && <p className="result">“{quote}”</p>}
</p>
    </div>
  );
}
