
import React from 'react';
import { View, Text, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface CustomAlertProps {
  visible: boolean;
  onClose: () => void;
  message: string;
}

const CustomAlert: React.FC<CustomAlertProps> = ({ visible, onClose, message }) => {
  return (
    <Modal
      transparent={true}
      animationType="fade"
      visible={visible}
      onRequestClose={onClose}
    >
      <View className="flex-1 justify-center items-center bg-gray-100 bg-opacity-10">
        <View className="bg-white rounded-2xl p-6 w-80 items-center shadow-lg">
          <Ionicons name="warning-outline" size={48} color="#F59E0B" />
          <Text className="text-lg font-bold text-slate-900 mt-4 text-center">
            Location Required
          </Text>
          <Text className="text-base text-slate-600 mt-2 text-center mb-6">
            {message}
          </Text>
          <TouchableOpacity
            className="bg-teal-600 py-3 px-8 rounded-xl"
            onPress={onClose}
          >
            <Text className="text-white font-semibold text-base">OK</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default CustomAlert;
