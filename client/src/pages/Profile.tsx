import React, { useState } from 'react';
import { User, Mail, Phone, Shield, Calendar, LogOut, Lock, Eye, EyeOff, Check, X } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { useAuth } from '../context/AuthContext';
import './Profile.css';

export const Profile: React.FC = () => {
  const { user, logout, updateProfile, changePassword } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    mobile: user?.mobile || '',
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError('');
    setSaveSuccess('');

    try {
      await updateProfile({
        name: formData.name,
        mobile: formData.mobile,
      });
      setSaveSuccess('Profile updated successfully');
      setIsEditing(false);
      setTimeout(() => setSaveSuccess(''), 3000);
    } catch (error: any) {
      setSaveError(error.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      name: user?.name || '',
      email: user?.email || '',
      mobile: user?.mobile || '',
    });
    setIsEditing(false);
    setSaveError('');
  };

  const handlePasswordChange = async () => {
    setPasswordError('');

    if (passwordData.newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters');
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }

    setIsSaving(true);

    try {
      await changePassword(passwordData.currentPassword, passwordData.newPassword);
      setSaveSuccess('Password changed successfully');
      setIsChangingPassword(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setSaveSuccess(''), 3000);
    } catch (error: any) {
      setPasswordError(error.message || 'Failed to change password');
    } finally {
      setIsSaving(false);
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'admin':
        return 'error';
      case 'inventory_manager':
        return 'primary';
      case 'warehouse_staff':
        return 'info';
      default:
        return 'neutral';
    }
  };

  const formatRole = (role: string) => {
    return role.split('_').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="profile-page">
      <div className="page-header">
        <div className="header-left">
          <User size={24} />
          <h1>My Profile</h1>
        </div>
        <Button variant="danger" onClick={logout}>
          <LogOut size={18} />
          Sign Out
        </Button>
      </div>

      {saveSuccess && (
        <div className="success-toast">
          <Check size={18} />
          {saveSuccess}
        </div>
      )}

      <div className="profile-content">
        <Card className="profile-card">
          <div className="profile-header">
            <div className="avatar-container">
              <div className="avatar">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} />
                ) : (
                  <span>{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                )}
              </div>
            </div>
            <div className="profile-title">
              <h2>{user?.name}</h2>
              <Badge variant={getRoleBadgeVariant(user?.role || '')}>
                {formatRole(user?.role || '')}
              </Badge>
            </div>
          </div>

          <div className="profile-body">
            <div className="profile-section">
              <h3>Personal Information</h3>

              {saveError && (
                <div className="error-message">
                  <X size={16} />
                  {saveError}
                </div>
              )}

              {isEditing ? (
                <div className="edit-form">
                  <div className="form-group">
                    <label>
                      <User size={16} />
                      Full Name
                    </label>
                    <Input
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="Enter your name"
                    />
                  </div>
                  <div className="form-group">
                    <label>
                      <Mail size={16} />
                      Email Address
                    </label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="Enter your email"
                      disabled
                    />
                    <span className="form-hint">Email cannot be changed</span>
                  </div>
                  <div className="form-group">
                    <label>
                      <Phone size={16} />
                      Mobile Number
                    </label>
                    <Input
                      value={formData.mobile}
                      onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                      placeholder="Enter your mobile number"
                    />
                  </div>
                  <div className="form-actions">
                    <Button variant="secondary" onClick={handleCancel} disabled={isSaving}>
                      Cancel
                    </Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                      {isSaving ? <Spinner size="small" /> : 'Save Changes'}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="info-list">
                  <div className="info-item">
                    <div className="info-icon">
                      <User size={18} />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Full Name</span>
                      <span className="info-value">{user?.name}</span>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-icon">
                      <Mail size={18} />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Email Address</span>
                      <span className="info-value">{user?.email}</span>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-icon">
                      <Phone size={18} />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Mobile Number</span>
                      <span className="info-value">{user?.mobile || 'Not provided'}</span>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-icon">
                      <Shield size={18} />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Role</span>
                      <span className="info-value">{formatRole(user?.role || '')}</span>
                    </div>
                  </div>
                  <div className="info-item">
                    <div className="info-icon">
                      <Calendar size={18} />
                    </div>
                    <div className="info-content">
                      <span className="info-label">Member Since</span>
                      <span className="info-value">
                        {user?.createdAt ? formatDate(user.createdAt) : 'Unknown'}
                      </span>
                    </div>
                  </div>
                  <div className="edit-button-container">
                    <Button variant="secondary" onClick={() => setIsEditing(true)}>
                      Edit Profile
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card className="security-card">
          <h3>Security</h3>
          <div className="security-section">
            {isChangingPassword ? (
              <div className="password-change-form">
                {passwordError && (
                  <div className="error-message">
                    <X size={16} />
                    {passwordError}
                  </div>
                )}
                <div className="form-group">
                  <label>Current Password</label>
                  <div className="password-input-wrapper">
                    <Input
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    >
                      {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <div className="password-input-wrapper">
                    <Input
                      type={showNewPassword ? 'text' : 'password'}
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      placeholder="Enter new password"
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <span className="form-hint">Minimum 6 characters</span>
                </div>
                <div className="form-group">
                  <label>Confirm New Password</label>
                  <Input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                    placeholder="Confirm new password"
                  />
                </div>
                <div className="form-actions">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setIsChangingPassword(false);
                      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
                      setPasswordError('');
                    }}
                    disabled={isSaving}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handlePasswordChange} disabled={isSaving}>
                    {isSaving ? <Spinner size="small" /> : 'Update Password'}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="security-item">
                  <div className="security-info">
                    <h4>
                      <Lock size={16} />
                      Password
                    </h4>
                    <p>Change your account password</p>
                  </div>
                  <Button variant="secondary" size="small" onClick={() => setIsChangingPassword(true)}>
                    Change Password
                  </Button>
                </div>
                <div className="security-item">
                  <div className="security-info">
                    <h4>
                      <Shield size={16} />
                      Two-Factor Authentication
                    </h4>
                    <p>Add an extra layer of security to your account</p>
                  </div>
                  <Badge variant="neutral">Coming Soon</Badge>
                </div>
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
