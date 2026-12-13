import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { requestPasswordOtp, resetPasswordWithOtp } from '../services/auth.service';
import '../styles/LoginForm.css';

const ForgotPasswordPage = () => {
  const [step, setStep] = useState('request'); // 'request' | 'verify'
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await requestPasswordOtp(email);
      setSuccess(response?.message || 'If an account with that email exists, a 6-digit OTP has been sent.');
      setStep('verify');
    } catch (err) {
      setError(err.message || 'Failed to send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const response = await resetPasswordWithOtp({ email, otp, newPassword });
      setSuccess(response?.message || 'Password updated successfully. You can now log in.');
      setOtp('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h2>🔑 Set / Reset Password</h2>
        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        {step === 'request' ? (
          <form onSubmit={handleRequestOtp}>
            <div className="form-group">
              <label htmlFor="reset-email">Email</label>
              <input
                id="reset-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your registered email"
              />
            </div>

            <button type="submit" disabled={loading} className="login-btn">
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </button>

            <p className="signup-link">
              Already received an OTP?{' '}
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setSuccess('');
                  setStep('verify');
                }}
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 600, color: 'inherit', textDecoration: 'underline' }}
              >
                Enter OTP
              </button>
            </p>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            <div className="form-group">
              <label htmlFor="verify-email">Email</label>
              <input
                id="verify-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="Enter your registered email"
              />
            </div>

            <div className="form-group">
              <label htmlFor="otp">6-Digit OTP</label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
                placeholder="Enter 6-digit OTP"
              />
            </div>

            <div className="form-group">
              <label htmlFor="new-password">New Password</label>
              <input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                placeholder="Min 6 chars (upper, lower, number)"
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirm-password">Confirm Password</label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                placeholder="Re-enter new password"
              />
            </div>

            <button type="submit" disabled={loading} className="login-btn">
              {loading ? 'Updating...' : 'Set Password'}
            </button>

            <p className="signup-link">
              Need a new code?{' '}
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setSuccess('');
                  setStep('request');
                }}
                style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontWeight: 600, color: 'inherit', textDecoration: 'underline' }}
              >
                Resend OTP
              </button>
            </p>
          </form>
        )}

        <p className="signup-link">
          <Link to="/login">Back to Login</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;

