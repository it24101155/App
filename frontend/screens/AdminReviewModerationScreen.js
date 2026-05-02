import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { getAllReviews, updateReviewStatus } from '../services/reviewService';

const AdminReviewModerationScreen = ({ token }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState('');

  const fetchAllReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const response = await getAllReviews(token);
      const items = response?.data?.data?.reviews || [];
      setReviews(items);
    } catch (apiError) {
      const message =
        apiError?.response?.data?.message || 'Failed to load reviews.';
      setError(message);
      Alert.alert('Error', message);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchAllReviews();
  }, [fetchAllReviews]);

  const handleUpdateStatus = async (reviewId, status) => {
    try {
      setError('');
      setUpdatingId(reviewId);
      await updateReviewStatus(reviewId, status, token);
      Alert.alert('Success', `Review ${status === 'approved' ? 'approved' : 'rejected'} successfully.`);
      await fetchAllReviews();
    } catch (apiError) {
      const message =
        apiError?.response?.data?.message || 'Failed to update review status.';
      setError(message);
      Alert.alert('Error', message);
    } finally {
      setUpdatingId('');
    }
  };

  const getStars = (value) => {
    const safeRating = Math.max(0, Math.min(5, Math.round(Number(value) || 0)));
    return `${'★'.repeat(safeRating)}${'☆'.repeat(5 - safeRating)}`;
  };

  const renderItem = ({ item }) => {
    const productText = item?.product?.name || item?.product?._id || String(item?.product || '-');
    const busy = updatingId === item?._id;
    const isAnyUpdateInProgress = Boolean(updatingId);
    const reviewStatus = item?.status || 'pending';

    const statusChipStyle =
      reviewStatus === 'approved'
        ? styles.statusApproved
        : reviewStatus === 'rejected'
          ? styles.statusRejected
          : styles.statusPending;

    return (
      <View style={styles.card}>
        <View style={styles.cardTopRow}>
          <Text style={styles.metaLabel}>Product</Text>
          <View style={[styles.statusChip, statusChipStyle]}>
            <Text style={styles.statusChipText}>{reviewStatus}</Text>
          </View>
        </View>
        <Text style={styles.productText}>{productText}</Text>

        <Text style={styles.ratingStars}>{getStars(item?.rating)}</Text>

        <Text style={styles.metaLabel}>Comment</Text>
        <Text style={styles.comment}>{item?.comment || '-'}</Text>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.button, styles.approveButton, isAnyUpdateInProgress ? styles.buttonDisabled : null]}
            onPress={() => handleUpdateStatus(item?._id, 'approved')}
            disabled={isAnyUpdateInProgress}
          >
            <Text style={styles.buttonText}>{busy ? 'Approving...' : 'Approve'}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.rejectButton, isAnyUpdateInProgress ? styles.buttonDisabled : null]}
            onPress={() => handleUpdateStatus(item?._id, 'rejected')}
            disabled={isAnyUpdateInProgress}
          >
            <Text style={styles.buttonText}>{busy ? 'Rejecting...' : 'Reject'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="small" color="#4F46E5" />
          <Text style={styles.loadingText}>Loading reviews...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={[styles.retryButton, loading ? styles.buttonDisabled : null]} onPress={fetchAllReviews} disabled={loading}>
            <Text style={styles.retryText}>Try Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!reviews.length) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.centerContainer}>
          <Text style={styles.emptyText}>No reviews found</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        <View style={styles.headerCard}>
          <Text style={styles.headerTitle}>Admin Review Moderation</Text>
          <Text style={styles.headerSubtitle}>Review, approve, or reject customer feedback.</Text>
        </View>

        <FlatList
          data={reviews}
          keyExtractor={(item, index) => item?._id || String(index)}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  headerCard: {
    marginHorizontal: 12,
    marginTop: 12,
    marginBottom: 8,
    backgroundColor: '#4F46E5',
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
    shadowColor: '#4F46E5',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 4,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#ffffff',
  },
  headerSubtitle: {
    marginTop: 4,
    color: '#e0e7ff',
    fontSize: 13,
  },
  listContent: {
    padding: 12,
    paddingTop: 4,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#F8FAFC',
  },
  loadingText: {
    marginTop: 10,
    color: '#4F46E5',
    fontWeight: '600',
  },
  emptyText: {
    color: '#475569',
    fontSize: 16,
  },
  errorText: {
    color: '#DC2626',
    textAlign: 'center',
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: '#EC4899',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  retryText: {
    color: '#ffffff',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 14,
    marginBottom: 12,
    shadowColor: '#0f172a',
    shadowOpacity: 0.07,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 9,
    elevation: 3,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  metaLabel: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '600',
  },
  productText: {
    color: '#0F172A',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  ratingStars: {
    fontSize: 20,
    color: '#F59E0B',
    marginBottom: 8,
  },
  comment: {
    color: '#334155',
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 10,
    paddingVertical: 9,
    marginTop: 5,
    marginBottom: 8,
    lineHeight: 20,
  },
  statusChip: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  statusPending: {
    backgroundColor: '#fff7ed',
    borderWidth: 1,
    borderColor: '#fdba74',
  },
  statusApproved: {
    backgroundColor: '#ecfdf3',
    borderWidth: 1,
    borderColor: '#86efac',
  },
  statusRejected: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fca5a5',
  },
  statusChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    textTransform: 'capitalize',
  },
  actionRow: {
    marginTop: 2,
    flexDirection: 'row',
    gap: 8,
  },
  button: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  approveButton: {
    backgroundColor: '#22C55E',
  },
  rejectButton: {
    backgroundColor: '#EF4444',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});

export default AdminReviewModerationScreen;
