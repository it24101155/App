import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { getApprovedReviewsByProduct } from '../services/reviewService';

const ReviewListScreen = ({ route, productId: productIdProp }) => {
  const productId = productIdProp || route?.params?.productId;
  const router = useRouter();

  const getStarRating = (value) => {
    const safeRating = Math.max(0, Math.min(5, Math.round(Number(value) || 0)));
    return `${'★'.repeat(safeRating)}${'☆'.repeat(5 - safeRating)}`;
  };

  const formatReviewDate = (value) => {
    if (!value) {
      return 'Unknown date';
    }

    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      return 'Unknown date';
    }

    return parsed.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        if (!productId) {
          setReviews([]);
          return;
        }

        const response = await getApprovedReviewsByProduct(productId);
        const items = response?.data?.data?.reviews || [];
        setReviews(items);
      } catch (error) {
        setReviews([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [productId]);

  const handleAddReview = () => {
    router.push('/add-review');
  };

  const handleLogin = () => {
    router.push('/login');
  };

  const Header = () => (
    <View style={styles.headerContainer}>
      <View style={styles.headerTopCard}>
        <Text style={styles.headerBadge}>Campus Feedback Hub</Text>
        <Text style={styles.headerTitle}>Customer Reviews</Text>
        <Text style={styles.headerSubtitle}>Read honest experiences and share your own review.</Text>
      </View>
      <View style={styles.headerActions}>
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Text style={styles.loginButtonText}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.addButton} onPress={handleAddReview}>
          <Text style={styles.addButtonText}>Add Review</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderItem = ({ item }) => {
    const reviewerName = item?.user?.name || 'Anonymous';
    const createdDate = formatReviewDate(item?.createdAt || item?.updatedAt);

    return (
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.reviewerName}>{reviewerName}</Text>
          <View style={styles.dateBadge}>
            <Text style={styles.reviewDate}>{createdDate}</Text>
          </View>
        </View>

        <View style={styles.ratingBadge}>
          <Text style={styles.ratingStars}>{getStarRating(item?.rating)}</Text>
        </View>

        <View style={styles.commentCard}>
          <Text style={styles.commentText}>{item?.comment || 'No comment provided.'}</Text>
        </View>
      </View>
    );
  };

  const ListEmptyComponent = () => {
    if (loading) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.loadingText}>Loading colorful reviews...</Text>
        </View>
      );
    }

    return (
      <View style={styles.centerContainer}>
        <Text style={styles.emptyText}>No reviews yet</Text>
      </View>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.container}>
          <Header />
          <View style={styles.centerContainer}>
            <Text style={styles.loadingText}>Loading colorful reviews...</Text>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.container}>
        <Header />

        <FlatList
          data={reviews}
          keyExtractor={(item, index) => item?._id || String(index)}
          renderItem={renderItem}
          ListEmptyComponent={ListEmptyComponent}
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
  listContent: {
    paddingHorizontal: 14,
    paddingTop: 2,
    paddingBottom: 18,
  },
  headerContainer: {
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 12,
  },
  headerTopCard: {
    backgroundColor: '#4F46E5',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 12,
    shadowColor: '#312e81',
    shadowOpacity: 0.22,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 12,
    elevation: 5,
  },
  headerBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EC4899',
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: '700',
    color: '#ffffff',
  },
  headerSubtitle: {
    color: '#e0e7ff',
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
  },
  addButton: {
    backgroundColor: '#EC4899',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: '#EC4899',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 3,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loginButton: {
    backgroundColor: '#4F46E5',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    shadowColor: '#4F46E5',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
    elevation: 3,
  },
  loginButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 15,
  },
  addButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 15,
  },
  centerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 32,
  },
  loadingText: {
    fontSize: 16,
    color: '#4F46E5',
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 15,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#4F46E5',
    shadowOpacity: 0.09,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
    elevation: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  reviewerName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0F172A',
    flexShrink: 1,
    marginRight: 10,
  },
  dateBadge: {
    backgroundColor: '#ede9fe',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  reviewDate: {
    fontSize: 12,
    color: '#4F46E5',
    fontWeight: '600',
  },
  ratingBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#fffbeb',
    borderColor: '#fcd34d',
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginBottom: 10,
  },
  ratingStars: {
    fontSize: 20,
    letterSpacing: 1,
    color: '#F59E0B',
  },
  commentCard: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
  },
  commentText: {
    fontSize: 14,
    color: '#0F172A',
    lineHeight: 21,
  },
});

export default ReviewListScreen;
