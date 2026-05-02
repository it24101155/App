import { useLocalSearchParams } from 'expo-router';
import AdminReviewModerationScreen from '../screens/AdminReviewModerationScreen';

export default function AdminReviewModerationRoute() {
  const params = useLocalSearchParams<{ token?: string }>();

  return <AdminReviewModerationScreen token={params.token} />;
}
