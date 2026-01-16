import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../interfacedousuario/AuthContext';
import { useToast } from '../interfacedousuario/ToastContext';
import { useForm } from './useForm';
import { validationRules } from './validation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AlertCircle, Loader2 } from 'lucide-react';

export default function LoginForm() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { success, error: toastError } = useToast();
  const [apiError, setApiError] = useState('');

  const validationRulesConfig = {
    email: [validationRules.required('Email'), validationRules.email()],
    password: [validationRules.required('Senha')]
  };

  const { formData, errors, touched, loading, handleChange, handleBlur, handleSubmit, getFieldProps } = useForm(
    { email: '', password: '' },
    async (data) => {
      try {
        setApiError('');
        await login(data.email, data.password);
        success('Login realizado com sucesso!');
        navigate('/');
      } catch (err) {
        const errorMsg = err.message || 'Erro ao fazer login. Verifique suas credenciais.';
        setApiError(errorMsg);
        toastError(errorMsg);
      }
    },
    validationRulesConfig
  );

  const emailProps = getFieldProps('email');
  const passwordProps = getFieldProps('password');

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 to-slate-800 p-4">
      <Card className="w-full max-w-md border-0 shadow-2xl">
        <CardHeader className="space-y-1 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-t-lg">
          <CardTitle className="text-2xl">Bem-vindo</CardTitle>
          <CardDescription className="text-emerald-100">
            Faça login para acessar sua conta
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6">
          {apiError && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">{apiError}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-medium">
                Email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="seu.email@exemplo.com"
                {...emailProps}
                aria-invalid={touched.email && !!errors.email}
                className={touched.email && errors.email ? 'border-red-500' : ''}
              />
              {touched.email && errors.email && (
                <p className="text-sm text-red-500">{errors.email}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-sm font-medium">
                Senha
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...passwordProps}
                aria-invalid={touched.password && !!errors.password}
                className={touched.password && errors.password ? 'border-red-500' : ''}
              />
              {touched.password && errors.password && (
                <p className="text-sm text-red-500">{errors.password}</p>
              )}
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold py-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Entrando...
                </>
              ) : (
                'Entrar'
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Não tem conta?{' '}
              <button
                onClick={() => navigate('/cadastro')}
                className="text-emerald-600 hover:text-emerald-700 font-semibold"
              >
                Registre-se aqui
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}