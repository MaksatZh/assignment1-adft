import { useAppDispatch, useAppSelector } from '@/app/hooks';
import { Card } from '@/shared/ui';
import { selectProfileError, selectProfileStatus, selectUser, updateProfile } from '../model/authSlice';
import { ProfileForm } from '../ui/ProfileForm';

export function ProfileContainer() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const status = useAppSelector(selectProfileStatus);
  const error = useAppSelector(selectProfileError);
  if (!user) return null;
  return (
    <Card title="Профиль">
      <ProfileForm
        user={user}
        saving={status === 'loading'}
        saved={status === 'succeeded'}
        error={error}
        onSave={(name) => dispatch(updateProfile({ name }))}
      />
    </Card>
  );
}
