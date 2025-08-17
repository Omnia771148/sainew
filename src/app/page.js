"use client";

import { useEffect, useState } from "react";

export default function Home() {
  const [location, setLocation] = useState({ lat: null, lon: null });
  const [error, setError] = useState(null);
  const [savedLink, setSavedLink] = useState(null);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          setLocation({ lat: latitude, lon: longitude });

          const mapLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
          setSavedLink(mapLink);

          // Save locally
          try {
            localStorage.setItem("applink", JSON.stringify(mapLink));
          } catch {
            console.error("Could not save locally");
          }

          // Save to MongoDB via API
          try {
            const res = await fetch("/api/save-location", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ url: mapLink })
            });

            const data = await res.json();
            console.log(data);
          } catch (err) {
            console.error("Failed to save to DB", err);
          }
        },
        (err) => {
          setError(err.message);
        }
      );
    } else {
      setError("Geolocation is not supported");
    }
  }, []);

  return (
    <div>
      <h1>Saved Location</h1>
      {error && <p style={{ color: "red" }}>Error: {error}</p>}
      <p>{savedLink || "No saved location found"}</p>
    </div>
  );
}
