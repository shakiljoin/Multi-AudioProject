import React, { useEffect, useRef, useState } from "react";
import shaka from "shaka-player";

export default function VideoPlayer() {
  const videoRef = useRef(null);
  const playerRef = useRef(null);
  const [audioTracks, setAudioTracks] = useState([]);

  useEffect(() => {
    shaka.polyfill.installAll();

    if (!shaka.Player.isBrowserSupported()) {
      console.error("❌ Browser not supported");
      return;
    }

    const video = videoRef.current;
    const player = new shaka.Player();
    playerRef.current = player;

    player
      .attach(video)
      .then(() => player.load("http://192.168.0.4:8080/manifest.mpd"))
      .then(() => {
        console.log("✅ Video loaded");

        const variants = player.getVariantTracks();
        console.log("🎧 All tracks:", variants);

        // Remove duplicate languages
        const uniqueTracks = [];
        const languages = new Set();

        variants.forEach((track) => {
          if (!languages.has(track.language)) {
            languages.add(track.language);
            uniqueTracks.push(track);
          }
        });

        setAudioTracks(uniqueTracks);
      })
      .catch((error) => {
        console.error("❌ Error loading video:", error);
      });

    return () => player.destroy();
  }, []);

  // 🎧 Switch audio
  const changeLanguage = (lang) => {
    const track = audioTracks.find((t) => t.language === lang);
    if (track) {
      playerRef.current.selectVariantTrack(track, true);
      console.log("Switched to:", lang);
    } else {
      console.log("Language not found:", lang);
    }
  };

  return (
    <div style={{ textAlign: "center", padding: "20px" }}>
      <h2>🎬 Multi Audio Video Player</h2>

      <video
        ref={videoRef}
        controls
        width="800"
        style={{
          background: "black",
          borderRadius: "10px",
          marginBottom: "20px",
        }}
      />

      <h3>Select Language:</h3>

      {audioTracks.length === 0 ? (
        <p>Loading audio tracks...</p>
      ) : (
        <div>
          <button
            onClick={() => changeLanguage("en")}
            style={{
              margin: "5px",
              padding: "10px 15px",
              cursor: "pointer",
              borderRadius: "5px",
              border: "none",
              background: "#28a745",
              color: "#fff",
            }}
          >
            English
          </button>

          <button
            onClick={() => changeLanguage("hi")}
            style={{
              margin: "5px",
              padding: "10px 15px",
              cursor: "pointer",
              borderRadius: "5px",
              border: "none",
              background: "#dc3545",
              color: "#fff",
            }}
          >
            Hindi
          </button>
        </div>
      )}
    </div>
  );
}