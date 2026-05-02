import { useLocalSearchParams } from 'expo-router';
import AdminReviewModerationScreen from '../screens/AdminReviewModerationScreen';

export default function AdminReviewsRoute() {
  const params = useLocalSearchParams<{ token?: string }>();

  return <AdminReviewModerationScreen token={params.token} />;
}
