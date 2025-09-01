
import { Audio } from 'expo-av';

let recording: Audio.Recording | null = null;

export const requestAudioPermissions = async () => {
  const { status } = await Audio.requestPermissionsAsync();
  return status === 'granted';
};

export const startRecording = async () => {
  const hasPermission = await requestAudioPermissions();
  if (!hasPermission) {
    throw new Error('Microphone permission not granted');
  }

  await Audio.setAudioModeAsync({
    allowsRecordingIOS: true,
    playsInSilentModeIOS: true,
  });

  const newRecording = new Audio.Recording();
  await newRecording.prepareToRecordAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
  await newRecording.startAsync();
  recording = newRecording;
};

export const stopRecording = async () => {
  if (!recording) {
    throw new Error('No active recording');
  }

  await recording.stopAndUnloadAsync();
  const uri = recording.getURI();
  recording = null;
  return uri;
};

export const playSound = async (uri: string) => {
  const { sound } = await Audio.Sound.createAsync({ uri });
  await sound.playAsync();
};
