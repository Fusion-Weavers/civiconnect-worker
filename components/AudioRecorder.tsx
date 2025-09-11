import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-av";
import React, { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from "react-native";
import * as FileSystem from "expo-file-system";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { useTranslation } from "react-i18next";

interface AudioRecorderProps {
  onTextConverted: (text: string) => void;
}

// IMPORTANT: Replace with your actual Gemini API key
const API_KEY = "AIzaSyCbxPKIvcTmh4QQrwkARK0FzRZbSc_FfTQ";

const genAI = new GoogleGenerativeAI(API_KEY);

export const AudioRecorder: React.FC<AudioRecorderProps> = ({ onTextConverted }) => {
  const { t } = useTranslation();
  const [recording, setRecording] = useState<Audio.Recording | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const startRecording = async () => {
    try {
      console.log("Requesting permissions..");
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });
      console.log("Starting recording..");
      const { recording } = await Audio.Recording.createAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      setRecording(recording);
      setIsRecording(true);
      console.log("Recording started");
    } catch (err) {
      console.error("Failed to start recording", err);
    }
  };

  const stopRecording = async () => {
    if (!recording) return;
    console.log("Stopping recording..");
    setIsRecording(false);
    await recording.stopAndUnloadAsync();
    const uri = recording.getURI();
    console.log("Recording stopped and stored at", uri);
    if (uri) {
      transcribeAudio(uri);
    }
    setRecording(null);
  };

  const transcribeAudio = async (uri: string) => {
    setIsTranscribing(true);
    try {
      const audioBase64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt =
        "Transcribe the speech in this audio. If there is no speech, or only background noise, please return an empty response.";
      const audioFile = {
        inlineData: {
          data: audioBase64,
          mimeType: "audio/mp4",
        },
      };

      const result = await model.generateContent([prompt, audioFile]);
      const response = await result.response;
      const text = response.text();

      // Don't submit audio descriptions as text, which are returned in brackets
      if (text.startsWith("[") && text.endsWith("]")) {
        onTextConverted("");
      } else {
        onTextConverted(text);
      }
    } catch (error) {
      console.error("Error transcribing audio:", error);
    } finally {
      setIsTranscribing(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={isRecording || isTranscribing ? styles.stopButton : styles.recordButton}
        onPress={isRecording ? stopRecording : startRecording}
        disabled={isTranscribing}
      >
        {isTranscribing ? (
          <View style={styles.transcribingContainer}>
            <ActivityIndicator size="large" color="teal" />
            <Text style={styles.transcribingText}>{t('audio_transcribing')}</Text>
          </View>
        ) : (
          <Ionicons
            name={isRecording ? "stop-circle-outline" : "mic-circle-outline"}
            size={64}
            color={isRecording ? "red" : "teal"}
          />
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
  },
  recordButton: {
    alignItems: "center",
    justifyContent: "center",
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: "#E0F7FA",
  },
  stopButton: {
    alignItems: "center",
    justifyContent: "center",
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: "#FFCDD2",
  },
  transcribingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  transcribingText: {
    marginTop: 8,
    color: 'teal',
    fontWeight: '500',
  }
});