import { useState } from "react";

function App() {
  const [isRecording, setIsRecording] = useState(false);
  const [status, setStatus] = useState("Idle");
  const [transcript, setTranscript] = useState("");
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  const [socket, setSocket] = useState<WebSocket | null>(null);

  // Check that env variable is visible
  console.log("KEY?", import.meta.env.VITE_DEEPGRAM_API_KEY);

  const startRecording = async () => {
    if (isRecording) return; // already recording, ignore

    try {
      setStatus("Requesting microphone...");

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setAudioStream(stream);

      const recorder = new MediaRecorder(stream, {
        mimeType: "audio/webm",
      });
      setMediaRecorder(recorder);

      // Open Deepgram WebSocket
      const dgSocket = new WebSocket(
        "wss://api.deepgram.com/v1/listen?model=nova-3",
        ["token", import.meta.env.VITE_DEEPGRAM_API_KEY as string]
      );
      setSocket(dgSocket);

      dgSocket.onopen = () => {
        console.log("Deepgram socket open");
        recorder.addEventListener("dataavailable", (event) => {
          if (event.data.size > 0 && dgSocket.readyState === WebSocket.OPEN) {
            dgSocket.send(event.data);
          }
        });

        recorder.start(150); // 250ms chunks
        setStatus("Listening... pls speak");
        setIsRecording(true);
      };

      dgSocket.onmessage = (message) => {
        const received = JSON.parse(message.data);
        const result =
          received.channel?.alternatives?.[0]?.transcript ?? "";
        if (result) {
          setTranscript((prev) => prev + " " + result);
        }
      };

      dgSocket.onerror = (err) => {
        console.error("Deepgram error", err);
        setStatus("Deepgram error");
      };

      dgSocket.onclose = () => {
        console.log("Deepgram socket closed");
      };
    } catch (err) {
      console.error(err);
      setStatus("Mic permission denied or error");
    }
  };

  const stopRecording = () => {
    if (!isRecording) return; // already stopped

    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      mediaRecorder.stop();
    }
    if (audioStream) {
      audioStream.getTracks().forEach((track) => track.stop());
    }
    if (socket && socket.readyState === WebSocket.OPEN) {
      socket.close(); // closes Deepgram stream
    }

    setIsRecording(false);
    setStatus("Idle");
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(transcript);
      alert("Transcript copied to clipboard");
    } catch {
      alert("Could not copy transcript");
    }
  };

  return (
    <div style={{ padding: "40px", fontFamily: "system-ui" }}>
      <h1>Wispr Clone</h1>
      <p>Status: {status}</p>

      <button
        style={{
          padding: "16px 32px",
          fontSize: "18px",
          backgroundColor: isRecording ? "#e57373" : "#4caf50",
          color: "white",
          border: "none",
          borderRadius: "8px",
          cursor: "pointer",
        }}
        onMouseDown={startRecording}
        onMouseUp={stopRecording}
        onMouseLeave={() => isRecording && stopRecording()}
      >
        Hold to Talk
      </button>

      <h2 style={{ marginTop: "24px" }}>Transcript</h2>
      <textarea
        style={{ width: "100%", height: "200px" }}
        value={transcript}
        readOnly
        placeholder="Your transcript will appear here..."
      />
      <button
        style={{ marginTop: "12px", padding: "8px 16px" }}
        onClick={copyToClipboard}
      >
        Copy Transcript
      </button>
    </div>
  );
}

export default App;
