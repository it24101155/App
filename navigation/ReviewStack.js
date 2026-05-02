import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import ReviewListScreen from '../screens/ReviewListScreen';
import AddReviewScreen from '../screens/AddReviewScreen';
import EditReviewScreen from '../screens/EditReviewScreen';
import AdminReviewModerationScreen from '../screens/AdminReviewModerationScreen';

const Stack = createNativeStackNavigator();

const ReviewStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerTitleAlign: 'center' }}>
      <Stack.Screen
        name="ReviewList"
        component={ReviewListScreen}
        options={{ title: 'Reviews' }}
      />

      <Stack.Screen
        name="AddReview"
        component={AddReviewScreen}
        // Example: navigation.navigate('AddReview', { productId: 'PRODUCT_ID' })
        options={({ route }) => ({
          title: route.params?.productId ? 'Add Review' : 'Add Review',
        })}
      />

      <Stack.Screen
        name="EditReview"
        component={EditReviewScreen}
        // Example: navigation.navigate('EditReview', { reviewId: 'REVIEW_ID', productId: 'PRODUCT_ID' })
        options={({ route }) => ({
          title: route.params?.reviewId ? 'Edit Review' : 'Edit Review',
        })}
      />

      <Stack.Screen
        name="AdminReviewModeration"
        component={AdminReviewModerationScreen}
        options={{ title: 'Review Moderation' }}
      />
    </Stack.Navigator>
  );
};

export default ReviewStack;
