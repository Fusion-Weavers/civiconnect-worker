import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text } from 'react-native';
import { useAuth } from '../contexts/AuthContext';

interface CommentFormProps {
  reportId: string;
  onCommentAdded: (newComment: any) => void;
}

const CommentForm: React.FC<CommentFormProps> = ({ reportId, onCommentAdded }) => {
  const { user } = useAuth();
  const [content, setContent] = useState('');

  const handleSubmit = async () => {
    if (!user || !content.trim()) return;

    // The actual insertion will be handled in the screen to simplify this component
        onCommentAdded({ comment: content, userId: user.id });
    setContent('');
  };

  if (!user) {
    return <Text className="text-gray-500">Please log in to comment.</Text>;
  }

  return (
    <View className="mt-4">
      <TextInput
        value={content}
        onChangeText={setContent}
        placeholder="Add a comment..."
        className="bg-gray-100 border border-gray-300 rounded-lg p-3"
        multiline
      />
      <TouchableOpacity
        onPress={handleSubmit}
        className="bg-blue-600 px-4 py-2 rounded-lg mt-2 self-end"
      >
        <Text className="text-white font-semibold">Post Comment</Text>
      </TouchableOpacity>
    </View>
  );
};

export default CommentForm;
