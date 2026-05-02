import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { createReview } from '../services/reviewService';

const AddReviewScreen = ({ route, navigation }) => {
  const { productId, token } = route.params || {};

  const [rating, setRating] = useState('');
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const validateForm = () => {
    const numericRating = Number(rating);

    if (!rating || Number.isNaN(numericRating)) {
      return 'Rating is required and must be a number.';
    }

    if (numericRating < 1 || numericRating > 5) {
      return 'Rating must be between 1 and 5.';
    }

    if (!comment.trim()) {
      return 'Comment is required.';
    }

    if (!productId) {
      return 'Missing product ID.';
    }

    if (!token) {
      return 'Missing auth token. Please login again.';
    }

    return null;
  };

  const handleSubmit = async () => {
    setMessage('');
    setError('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setLoading(true);

      await createReview(
        {
          product: productId,
          rating: Number(rating),
          comment: comment.trim(),
        },
        token
      );

      setMessage('Review submitted successfully.');
      setRating('');
      setComment('');

      Alert.alert('Success', 'Your review has been submitted.');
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
    <View style={styles.container}>
      <Text style={styles.title}>Add Review</Text>

      <Text style={styles.label}>Rating (1 to 5)</Text>
      <TextInput
        style={styles.input}
        value={rating}
        onChangeText={setRating}
        placeholder="Enter rating"
        keyboardType="numeric"
        maxLength={3}
      />

      <Text style={styles.label}>Comment</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={comment}
        onChangeText={setComment}
        placeholder="Write your feedback"
        multiline
        numberOfLines={4}
      />

      {message ? <Text style={styles.successText}>{message}</Text> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <TouchableOpacity
        style={[styles.button, loading ? styles.buttonDisabled : null]}
        onPress={handleSubmit}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.buttonText}>Submit Review</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity style={styles.secondaryButton} onPress={() => navigation?.goBack()}>
        <Text style={styles.secondaryButtonText}>Back</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 16,
    color: '#222222',
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    color: '#333333',
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d9d9d9',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 14,
  },
  textArea: {
    minHeight: 110,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#1d4ed8',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    marginTop: 10,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#1d4ed8',
    fontSize: 14,
    fontWeight: '600',
  },
  successText: {
    color: '#166534',
    marginBottom: 10,
    fontSize: 14,
  },
  errorText: {
    color: '#b91c1c',
    marginBottom: 10,
    fontSize: 14,
  },
});

export default AddReviewScreen;
