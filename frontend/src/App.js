import React, { useEffect, useState } from "react";
import axios from "axios";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function App() {
  const API = "http://localhost:5001";

  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [code, setCode] = useState("");

  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  const [urlList, setUrlList] = useState([]);
  const [selectedCode, setSelectedCode] = useState("");

  const [chartData, setChartData] = useState(null);

  // -------------------------
  // FETCH URL LIST
  // -------------------------
  const fetchUrls = async () => {
    try {
      const res = await axios.get(`${API}/api/urls`);
      setUrlList(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  // -------------------------
  // RATE LIMIT TIMER
  // -------------------------
  useEffect(() => {
    if (retry <= 0) return;

    const interval = setInterval(() => {
      setRetry((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [retry]);

  // -------------------------
  // SHORTEN URL
  // -------------------------
  const handleShorten = async () => {
    try {
      setError("");

      const res = await axios.post(`${API}/api/shorten`, { url });

      setShortUrl(res.data.shortUrl);
      setCode(res.data.code);

      fetchUrls();
    } catch (err) {
      if (err.response?.status === 429) {
        setRetry(err.response.data.retryAfter);
        setError("Rate limit exceeded");
      } else {
        setError("Something went wrong");
      }
    }
  };

  // -------------------------
  // FETCH ANALYTICS
  // -------------------------
  const fetchAnalytics = async (selected = selectedCode) => {
    if (!selected) return;

    try {
      const res = await axios.get(
        `${API}/api/analytics/${selected}`
      );

      const labels = Object.keys(res.data.clicksByDate);
      const values = Object.values(res.data.clicksByDate);

      setChartData({
        labels,
        datasets: [
          {
            label: "Clicks (Last 7 Days)",
            data: values,
            borderColor: "blue",
            tension: 0.3
          }
        ]
      });
    } catch (err) {
      console.log(err);
    }
  };

  // -------------------------
  // SELECT URL
  // -------------------------
  const handleSelect = (e) => {
    const value = e.target.value;
    setSelectedCode(value);
    fetchAnalytics(value);
  };

  return (
    <div style={{ padding: 30, fontFamily: "Arial" }}>
      <h2>🔗 URL Shortener System</h2>

      {/* ---------------- CREATE ---------------- */}
      <div>
        <input
          style={{ width: 300, padding: 8 }}
          placeholder="Enter long URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />

        <button onClick={handleShorten} style={{ marginLeft: 10 }}>
          Shorten
        </button>

        {error && (
          <p style={{ color: "red" }}>
            {error} {retry > 0 && `Retry in ${retry}s`}
          </p>
        )}

        {shortUrl && (
          <p>
            Short URL:{" "}
            <a href={shortUrl} target="_blank" rel="noopener noreferrer">
              {shortUrl}
            </a>
          </p>
        )}
      </div>

      <hr />

      {/* ---------------- URL LIST ---------------- */}
      <div>
        <h3>📌 Your Short URLs</h3>

        <select onChange={handleSelect}>
          <option value="">Select URL</option>
          {urlList.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <button
          onClick={() => fetchAnalytics(selectedCode)}
          style={{ marginLeft: 10 }}
        >
          🔄 Refresh
        </button>
      </div>

      {/* ---------------- CHART ---------------- */}
      <div style={{ width: 500, marginTop: 30 }}>
        {chartData && (
          <>
            <h3>📊 Analytics (Last 7 Days)</h3>
            <Line data={chartData} />
          </>
        )}
      </div>
    </div>
  );
}

export default App;