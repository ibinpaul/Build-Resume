import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';

export const LoginPage = () => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const { login } = useAuth();
  
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setIsLoading(true);

    try {
      await login(formData);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message || 'Failed to login. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome Back" description="Sign in to your resume workspace.">
      {state?.registered && <p className="form-status" role="status">Account created. Sign in to get started.</p>}
      {serverError && (
            <div role="alert" className="form-error">
          {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              id="email"
              label="Email Address"
              type="email"
              autoComplete="email"
              placeholder="alex@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <Input
              id="password"
              label="Password"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <Button type="submit" variant="primary" size="lg" isLoading={isLoading} className="mt-2 w-full">
              Sign In
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-zinc-500">
            Don't have an account?{' '}
            <Link to="/register" className="font-semibold text-zinc-900 dark:text-zinc-100 hover:underline">
              Create one
            </Link>
          </div>
    </AuthLayout>
  );
};