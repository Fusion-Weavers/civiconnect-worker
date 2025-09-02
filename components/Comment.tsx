import React from 'react';
import { View, Text } from 'react-native';
import { Comment as CommentType } from '../types';

interface CommentProps {
  comment: CommentType;
}

const Comment: React.FC<CommentProps> = ({ comment }) => {
  return (
    <View className="p-4 border-b border-gray-200">
      <Text className="font-bold">{comment.userId}</Text>
      <Text className="mt-1">{comment.content}</Text>
      <Text className="text-xs text-gray-500 mt-2">{new Date(comment.createdAt).toLocaleString()}</Text>
    </View>
  );
};

export default Comment;
