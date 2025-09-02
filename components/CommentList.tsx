import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator } from 'react-native';
import { commentDB } from '../lib/database';
import { Comment as CommentType } from '../types';
import Comment from './Comment';

interface CommentListProps {
  reportId: string;
}

const CommentList: React.FC<CommentListProps> = ({ reportId }) => {
  const [comments, setComments] = useState<CommentType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const fetchedComments = await commentDB.getByReportId(reportId);
        setComments(fetchedComments);
      } catch (error) {
        console.error('Error fetching comments:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [reportId]);

  if (loading) {
    return <ActivityIndicator />;
  }

  return (
    <View>
      {comments.length === 0 ? (
        <Text className="text-gray-500">No comments yet.</Text>
      ) : (
        comments.map(comment => <Comment key={comment.id} comment={comment} />)
      )}
    </View>
  );
};

export default CommentList;
