
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Modal, Text, TouchableOpacity, View } from 'react-native';

interface CustomAlertProps {
  visible: boolean;
  onClose: () => void;
  message: string;
  title?: string;
}

const CustomAlert: React.FC<CustomAlertProps> = ({ visible, onClose, message, title = "Alert" }) => {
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
            {title}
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
