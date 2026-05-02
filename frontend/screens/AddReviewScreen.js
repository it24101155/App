import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createReview } from '../services/reviewService';
import { TOKEN_STORAGE_KEY } from '../services/apiClient';

const PRODUCT_ID = '67f8c1a2b3d4e5f678901234';

const AddReviewScreen = () => {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const onSubmit = async () => {
    setMessage('');
    setError('');

    if (!rating || rating < 1 || rating > 5) {
      setError('Rating must be between 1 and 5.');
      return;
    }

    if (!comment.trim()) {
      setError('Comment cannot be empty.');
      return;
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem(TOKEN_STORAGE_KEY);

      if (!token) {
        setError('Please log in first');
        Alert.alert('Login Required', 'Please log in first', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Go to Login', onPress: () => router.push('/login') },
        ]);
        return;
      }

      await createReview(
        {
          product: PRODUCT_ID,
          rating,
          comment: comment.trim(),
        },
        token
      );

      setMessage('Review submitted successfully.');
      Alert.alert('Success', 'Review submitted successfully.');
      setRating(0);
      setComment('');
    } catch (apiError) {
      const apiMessage =
        apiError?.response?.data?.message || 'Failed to submit review. Please try again.';
      setError(apiMessage);
      Alert.alert('Error', apiMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        <View style={styles.headerPanel}>
          <Text style={styles.headerBadge}>Review & Feedback</Text>
          <Text style={styles.title}>Add Review</Text>
          <Text style={styles.subtitle}>Share your experience to help others make better choices.</Text>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.label}>Rating</Text>
          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map((value) => (
              <TouchableOpacity
                key={value}
                onPress={() => setRating(value)}
                disabled={loading}
                style={[styles.starButton, value <= rating ? styles.starButtonSelected : null]}
              >
                <Text style={[styles.starText, value <= rating ? styles.starFilled : styles.starOutline]}>
                  {value <= rating ? '★' : '☆'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Comment</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Write your comment"
            placeholderTextColor="#9ca3af"
            multiline
            value={comment}
            onChangeText={setComment}
            editable={!loading}
          />

          {message ? <Text style={styles.successText}>{message}</Text> : null}
          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.button, loading ? styles.buttonDisabled : null]}
            onPress={onSubmit}
            disabled={loading}
          >
            {loading ? <ActivityIndicator size="small" color="#ffffff" /> : null}
            <Text style={styles.buttonText}>{loading ? 'Submitting...' : 'Submit Review'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f3f4ff',
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
  },
  headerPanel: {
    backgroundColor: '#4f46e5',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 14,
    shadowColor: '#312e81',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 5,
  },
  headerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#ec4899',
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 10,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#ffffff',
  },
  subtitle: {
    marginTop: 6,
    color: '#ede9fe',
    fontSize: 14,
    lineHeight: 20,
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#1f2937',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 10,
    elevation: 3,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#dbe3ff',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
    color: '#111827',
  },
  starRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  starButton: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  starButtonSelected: {
    backgroundColor: '#fdf2f8',
    borderColor: '#f9a8d4',
  },
  starText: {
    fontSize: 28,
    lineHeight: 30,
  },
  starFilled: {
    color: '#ec4899',
  },
  starOutline: {
    color: '#94a3b8',
  },
  textArea: {
    minHeight: 130,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#7c3aed',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    flexDirection: 'row',
    gap: 8,
    shadowColor: '#6d28d9',
    shadowOpacity: 0.25,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.75,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 15,
  },
  successText: {
    color: '#15803d',
    marginBottom: 10,
    fontWeight: '600',
  },
  errorText: {
    color: '#b91c1c',
    marginBottom: 10,
    fontWeight: '600',
  },
});

export default AddReviewScreen;
