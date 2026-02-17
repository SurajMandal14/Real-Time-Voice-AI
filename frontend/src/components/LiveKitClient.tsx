import React, { useState, useEffect, useCallback } from "react";
import {
  Room,
  RoomEvent,
  RemoteTrack,
  RemoteTrackPublication,
} from "livekit-client";
import "./LiveKitClient.css";
import apiClient from "../utils/apiClient";

interface LiveKitClientProps {
  systemPrompt: string;
  onRAGUpdate: (sources: any[]) => void;
  onTranscriptUpdate: (entry: any) => void;
}

const LiveKitClient: React.FC<LiveKitClientProps> = ({
  systemPrompt,
  onRAGUpdate,
  onTranscriptUpdate,
}) => {
  const [room, setRoom] = useState<Room | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isCallActive, setIsCallActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [status, setStatus] = useState<string>("Ready to connect");
  const [participantName, setParticipantName] = useState("User");
  const [recordedAudio, setRecordedAudio] = useState<Blob | null>(null);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(
    null,
  );
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);

  const roomName = "voice-ai-room";

  const connectToRoom = async () => {
    try {
      setStatus("Connecting to LiveKit...");

      // Create room if needed
      await apiClient.createRoom(roomName);

      // Get access token
      const tokenResponse = await apiClient.getLiveKitToken(
        roomName,
        participantName,
      );

      console.log("Token response:", tokenResponse);
      console.log("Token value:", tokenResponse.token);
      console.log("Token type:", typeof tokenResponse.token);

      // Connect to room
      const newRoom = new Room({
        adaptiveStream: true,
        dynacast: true,
      });

      // Set up event listeners
      newRoom.on(RoomEvent.Connected, () => {
        setIsConnected(true);
        setStatus("Connected to room");
        console.log("Connected to LiveKit room");
      });

      newRoom.on(RoomEvent.Disconnected, () => {
        setIsConnected(false);
        setIsCallActive(false);
        setStatus("Disconnected from room");
        console.log("Disconnected from LiveKit room");
      });

      newRoom.on(RoomEvent.TrackSubscribed, handleTrackSubscribed);

      // Connect
      await newRoom.connect(tokenResponse.wsUrl, tokenResponse.token);
      setRoom(newRoom);
    } catch (error: any) {
      console.error("Connection error:", error);
      setStatus(`Error: ${error.message}`);
    }
  };

  const disconnectFromRoom = () => {
    if (room) {
      room.disconnect();
      setRoom(null);
      setIsConnected(false);
      setIsCallActive(false);
      setStatus("Disconnected");
    }
  };

  const handleTrackSubscribed = (
    track: RemoteTrack,
    publication: RemoteTrackPublication,
  ) => {
    if (track.kind === "audio") {
      const audioElement = track.attach();
      document.body.appendChild(audioElement);
      audioElement.play();
    }
  };

  const startCall = async () => {
    if (!room) {
      setStatus("Please connect to room first");
      return;
    }

    try {
      setStatus("Starting call...");

      // Enable microphone
      await room.localParticipant.setMicrophoneEnabled(true);

      // Check if we should use browser speech recognition
      const SpeechRecognition =
        (window as any).SpeechRecognition ||
        (window as any).webkitSpeechRecognition;

      if (SpeechRecognition) {
        // Use browser Web Speech API
        const recognition = new SpeechRecognition();
        recognition.continuous = true; // Keep listening for continued speech
        recognition.interimResults = true; // Show interim results
        recognition.lang = "en-US";
        recognition.maxAlternatives = 1;

        let finalTranscript = "";
        let silenceTimer: NodeJS.Timeout | null = null;

        recognition.onstart = () => {
          setStatus(
            "Listening... (speak now, using browser speech recognition)",
          );
        };

        recognition.onresult = async (event: any) => {
          // Clear any existing silence timer
          if (silenceTimer) {
            clearTimeout(silenceTimer);
          }

          // Build complete transcript from all results
          let interimTranscript = "";
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              finalTranscript += transcript + " ";
            } else {
              interimTranscript += transcript;
            }
          }

          const currentTranscript = finalTranscript + interimTranscript;
          console.log("Current transcript:", currentTranscript);
          setStatus(`Listening: "${currentTranscript}"`);

          // Set timer to process after 1.5 seconds of silence
          silenceTimer = setTimeout(async () => {
            recognition.stop();

            const transcript = finalTranscript.trim();
            if (!transcript) return;

            console.log("Final transcript:", transcript);

            onTranscriptUpdate({
              timestamp: new Date().toLocaleTimeString(),
              speaker: "User",
              text: transcript,
              isFinal: true,
            });

            setStatus("Generating response...");

            try {
              // Get LLM response with the transcribed text
              const llmResponse = await apiClient.generateResponse(
                transcript,
                systemPrompt,
              );

              // Update RAG panel
              onRAGUpdate(llmResponse.retrieved_chunks);

              // Add agent response to transcript
              onTranscriptUpdate({
                timestamp: new Date().toLocaleTimeString(),
                speaker: "Agent",
                text: llmResponse.answer,
                isFinal: true,
              });

              setStatus("Speaking response...");

              // Use browser speech synthesis
              if ("speechSynthesis" in window) {
                const utterance = new SpeechSynthesisUtterance(
                  llmResponse.answer,
                );
                window.speechSynthesis.speak(utterance);
                utterance.onend = () => {
                  setStatus("Ready for next interaction");
                  setIsCallActive(false);
                };
              } else {
                setStatus("Ready for next interaction");
                setIsCallActive(false);
              }
            } catch (error: any) {
              console.error("Error generating response:", error);
              setStatus(`Error: ${error.message}`);
              setIsCallActive(false);
            }
          }, 1500); // Wait 1.5 seconds after last speech
        };

        recognition.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error);
          setStatus(`Speech recognition error: ${event.error}`);
          setIsCallActive(false);
        };

        recognition.onend = () => {
          console.log("Speech recognition ended");
          if (isCallActive) {
            setStatus("Ready for next interaction");
            setIsCallActive(false);
          }
        };

        // Start recognition
        recognition.start();
        setIsCallActive(true);
      } else {
        // Fallback to MediaRecorder + backend STT
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true,
        });
        const recorder = new MediaRecorder(stream);

        const chunks: Blob[] = [];
        recorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            chunks.push(e.data);
          }
        };

        recorder.onstop = async () => {
          const audioBlob = new Blob(chunks, { type: "audio/webm" });
          setRecordedAudio(audioBlob);
          await processAudio(audioBlob);
        };

        recorder.start();
        setMediaRecorder(recorder);
        setIsCallActive(true);
        setStatus("Call active - speak into your microphone");

        // Auto-stop after 10 seconds (for demo purposes)
        setTimeout(() => {
          if (recorder.state === "recording") {
            stopCall();
          }
        }, 10000);
      }
    } catch (error: any) {
      console.error("Error starting call:", error);
      setStatus(`Error: ${error.message}`);
    }
  };

  const stopCall = () => {
    if (mediaRecorder && mediaRecorder.state === "recording") {
      mediaRecorder.stop();
      setMediaRecorder(null);
    }

    if (room) {
      room.localParticipant.setMicrophoneEnabled(false);
    }

    setIsCallActive(false);
    setStatus("Processing audio...");
  };

  const processAudio = async (audioBlob: Blob) => {
    try {
      setStatus("Transcribing audio...");
      console.log("Processing audio, blob size:", audioBlob.size);

      // Convert blob to buffer and send to backend
      const arrayBuffer = await audioBlob.arrayBuffer();
      const buffer = new Uint8Array(arrayBuffer);

      // Create FormData for audio upload
      const formData = new FormData();
      formData.append("audio", audioBlob, "recording.webm");

      console.log("Sending to STT endpoint...");

      // Send to STT with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      try {
        const response = await fetch(
          "http://localhost:3001/api/stt/transcribe",
          {
            method: "POST",
            body: formData,
            signal: controller.signal,
          },
        );

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(
            `STT request failed: ${response.status} ${response.statusText}`,
          );
        }

        const transcriptData = await response.json();
        console.log("Transcript data:", transcriptData);

        const userText = transcriptData.text;
        console.log("User text:", userText);
        console.log("User text type:", typeof userText);

        if (
          !userText ||
          userText ===
            "STT service not available on backend. Use frontend speech recognition."
        ) {
          // Backend STT not available - this shouldn't happen if we're using browser speech recognition
          setStatus(
            "STT not available. Please use browser speech recognition mode.",
          );
          return;
        }

        // Add to transcript
        onTranscriptUpdate({
          timestamp: new Date().toLocaleTimeString(),
          speaker: "User",
          text: userText,
          isFinal: true,
        });

        setStatus("Generating response...");

        // Get LLM response with RAG
        const llmResponse = await apiClient.generateResponse(
          userText,
          systemPrompt,
        );

        // Update RAG panel
        onRAGUpdate(llmResponse.retrieved_chunks);

        // Add agent response to transcript
        onTranscriptUpdate({
          timestamp: new Date().toLocaleTimeString(),
          speaker: "Agent",
          text: llmResponse.answer,
          isFinal: true,
        });

        setStatus("Synthesizing speech...");

        // Get TTS audio
        const ttsAudioBlob = await apiClient.synthesizeSpeech(
          llmResponse.answer,
          llmResponse.speakable_ssml,
        );

        // Play audio response
        const audioUrl = URL.createObjectURL(ttsAudioBlob);
        const audio = new Audio(audioUrl);
        audio.play();

        audio.onended = () => {
          setStatus("Ready for next interaction");
        };
      } catch (error: any) {
        clearTimeout(timeoutId);
        if (error.name === "AbortError") {
          console.error("STT request timed out");
          setStatus("Error: STT request timed out");
        } else {
          throw error; // Re-throw to outer catch
        }
      }
    } catch (error: any) {
      console.error("Error processing audio:", error);
      setStatus(`Error: ${error.message}`);
    }
  };

  const toggleMute = () => {
    if (room) {
      const newMutedState = !isMuted;
      room.localParticipant.setMicrophoneEnabled(!newMutedState);
      setIsMuted(newMutedState);
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (room) {
        room.disconnect();
      }
    };
  }, [room]);

  return (
    <div className="panel livekit-client">
      <h2>🎙️ Voice Interface</h2>

      <div className="connection-section">
        <div className="input-group">
          <label>Participant Name:</label>
          <input
            type="text"
            value={participantName}
            onChange={(e) => setParticipantName(e.target.value)}
            disabled={isConnected}
            placeholder="Enter your name"
          />
        </div>

        {!isConnected ? (
          <button className="btn-connect" onClick={connectToRoom}>
            🔗 Connect to Room
          </button>
        ) : (
          <button className="btn-disconnect" onClick={disconnectFromRoom}>
            🔌 Disconnect
          </button>
        )}
      </div>

      <div className="status-bar">
        <div
          className={`status-indicator ${isConnected ? "connected" : "disconnected"}`}
        >
          {isConnected ? "🟢 Connected" : "⚪ Disconnected"}
        </div>
        <div className="status-text">{status}</div>
      </div>

      <div className="call-controls">
        {!isCallActive ? (
          <button
            className="btn-call-start"
            onClick={startCall}
            disabled={!isConnected}
          >
            🎤 Start Voice Interaction
          </button>
        ) : (
          <button className="btn-call-stop" onClick={stopCall}>
            🛑 Stop Recording
          </button>
        )}

        <button
          className={`btn-mute ${isMuted ? "muted" : ""}`}
          onClick={toggleMute}
          disabled={!isConnected}
        >
          {isMuted ? "🔇 Unmute" : "🔊 Mute"}
        </button>
      </div>

      <div className="info-section">
        <h3>How to use:</h3>
        <ol>
          <li>Connect to the LiveKit room</li>
          <li>Upload documents to the Knowledge Base (left panel)</li>
          <li>Click "Start Voice Interaction" and speak your question</li>
          <li>The agent will respond with voice and show sources used</li>
        </ol>
      </div>
    </div>
  );
};

export default LiveKitClient;
