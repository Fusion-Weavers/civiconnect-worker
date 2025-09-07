import React from 'react';
import { View, Text, Button, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAudioStore } from '../../stores/audioStore';
import { playSound } from '../../lib/audioService';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

const AudioScreen = () => {
  const { isRecording, recordingUri, start, stop, reset, error } = useAudioStore();

  const handlePlay = () => {
    if (recordingUri) {
      playSound(recordingUri);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Add a Voice Note</Text>
      <Text style={styles.instructions}>
        You can add a voice note to provide more details about the issue.
      </Text>

      {error && <Text style={styles.errorText}>{error}</Text>}

      <View style={styles.controlsContainer}>
        {!isRecording && !recordingUri && (
          <TouchableOpacity style={styles.recordButton} onPress={start}>
            <Ionicons name="mic" size={64} color="white" />
          </TouchableOpacity>
        )}

        {isRecording && (
          <TouchableOpacity style={[styles.recordButton, styles.stopButton]} onPress={stop}>
            <Ionicons name="stop" size={64} color="white" />
          </TouchableOpacity>
        )}

        {recordingUri && !isRecording && (
          <View style={styles.playbackContainer}>
            <Text style={styles.playbackText}>Voice note recorded.</Text>
            <View style={styles.playbackButtons}>
              <Button title="Play" onPress={handlePlay} />
              <Button title="Re-record" onPress={reset} />
            </View>
          </View>
        )}
      </View>

      <View style={styles.navButtons}>
        <Button title="Back" onPress={() => router.back()} />
        <Button title="Next" onPress={() => router.back()} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
    justifyContent: 'space-between',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  instructions: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  controlsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recordButton: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#3498db',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopButton: {
    backgroundColor: '#e74c3c',
  },
  playbackContainer: {
    alignItems: 'center',
  },
  playbackText: {
    fontSize: 18,
    marginBottom: 20,
  },
  playbackButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  errorText: {
    color: 'red',
    textAlign: 'center',
    marginBottom: 10,
  },
  navButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
  },
});

export default AudioScreen;