import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import EmptyState from './EmptyState';
import LoadError from './LoadError';
import { toThaiError } from '../utils/errorMessage';

/**
 * What a page shows when the signed-in user's profile is not available.
 * A failed request gets a retry; a profile that truly is missing gets a way
 * to sign in again. Never a dead end.
 */
const ProfileMissing = ({ error = null, onRetry = null, purpose = '' }) => {
  const { logout } = useAuth();

  if (error) {
    return (
      <LoadError
        message={toThaiError(error, 'โหลดข้อมูลบัญชีผู้ใช้ไม่สำเร็จ กรุณาลองอีกครั้ง')}
        onRetry={onRetry}
      />
    );
  }

  return (
    <EmptyState
      type="warning"
      icon="fa-user-slash"
      title="ไม่พบข้อมูลผู้ใช้งาน"
      message={`กรุณาเข้าสู่ระบบใหม่อีกครั้ง${purpose ? `เพื่อ${purpose}` : ''}`}
      actionLabel="เข้าสู่ระบบใหม่"
      onAction={logout}
    />
  );
};

export default ProfileMissing;
