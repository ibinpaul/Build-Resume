import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../../components/layout/AuthLayout';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import api from '../../services/api';

export const RegisterPage = () => {
  const navigate = useNavigate();
  // 1. Updated state key to fullName
  const [formData, setFormData] = useState({ fullName: '', email: '', password: '' });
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
      await api.post('/auth/register', formData);
      navigate('/login', { state: { registered: true } });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Create an Account" description="Set up your resume workspace.">
      {serverError && (
            <div role="alert" className="form-error">
          {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {/* 2. Updated input id to fullName */}
            <Input
              id="fullName"
              label="Full Name"
              type="text"
              autoComplete="name"
              placeholder="Alex Johnson"
              value={formData.fullName}
              onChange={handleChange}
              required
            />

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
              autoComplete="new-password"
              minLength={8}
              helperText="Use at least 8 characters."
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <Button type="submit" variant="primary" size="lg" isLoading={isLoading} className="mt-2 w-full">
              Sign Up
            </Button>
          </form>

          <div className="mt-6 text-center text-xs text-zinc-500">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-zinc-900 dark:text-zinc-100 hover:underline">
              Sign In
            </Link>
          </div>
    </AuthLayout>
  );
};