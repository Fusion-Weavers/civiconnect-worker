import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { playSound } from '../../lib/audioService';
import { useAudioStore } from '../../stores/audioStore';

const AudioScreen = () => {
  const { t } = useTranslation();
  const { isRecording, recordingUri, start, stop, reset, error } = useAudioStore();

  const handlePlay = () => {
    if (recordingUri) {
      playSound(recordingUri);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>{t("audioAddVoiceNote")}</Text>
      <Text style={styles.instructions}>
        {t("audioInstructions")}
      </Text>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <View style={styles.controlsContainer}>
        {!isRecording && !recordingUri ? (
          <TouchableOpacity style={styles.recordButton} onPress={start}>
            <Ionicons name="mic" size={64} color="white" />
          </TouchableOpacity>
        ) : null}

        {isRecording ? (
          <TouchableOpacity style={[styles.recordButton, styles.stopButton]} onPress={stop}>
            <Ionicons name="stop" size={64} color="white" />
          </TouchableOpacity>
        ) : null}

        {recordingUri && !isRecording ? (
          <View style={styles.playbackContainer}>
            <Text style={styles.playbackText}>{t("audioNoteRecorded")}</Text>
            <View style={styles.playbackButtons}>
              <Button title={t("audioPlay")} onPress={handlePlay} />
              <Button title={t("audioRerecord")} onPress={reset} />
            </View>
          </View>
        ) : null}
      </View>

      <View style={styles.navButtons}>
        <Button title={t("audioBack")} onPress={() => router.back()} />
        <Button title={t("audioNext")} onPress={() => router.back()} />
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