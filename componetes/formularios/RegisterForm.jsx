import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../interfacedousuario/AuthContext';
import { useToast } from '../interfacedousuario/ToastContext';
import { useForm } from './useForm';
import { validationRules } from './validation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { AlertCircle, Loader2, User, Mail, Phone, Lock } from 'lucide-react';

export default function RegisterForm() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { success, error: toastError } = useToast();
  const [userType, setUserType] = useState('client');
  const [apiError, setApiError] = useState('');

  const validationRulesConfig = {
    name: [validationRules.required('Nome'), validationRules.minLength(3)],
    email: [validationRules.required('Email'), validationRules.email()],
    password: [validationRules.password()],
    passwordConfirm: [validationRules.passwordConfirm('password')],
    phone: [validationRules.required('Telefone'), validationRules.phone()],
    ...(userType === 'cleaner' && {
      pixKey: [validationRules.required('Chave PIX'), validationRules.pixKey()]
    })
  };

  const { formData, errors, touched, loading, handleChange, handleBlur, handleSubmit, getFieldProps } = useForm(
    {
      name: '',
      email: '',
      password: '',
      passwordConfirm: '',
      phone: '',
      pixKey: '',
      bio: ''
    },
    async (data) => {
      try {
        setApiError('');
        await register({
          name: data.name,
          email: data.email,
          password: data.password,
          phone: data.phone,
          user_type: userType,
          ...(userType === 'cleaner' && { bio: data.bio, pix_key: data.pixKey })
        });
        success('Conta criada com sucesso! Bem-vindo!');
        navigate('/');
      } catch (err) {
        const errorMsg = err.message || 'Erro ao criar conta. Tente novamente.';
        setApiError(errorMsg);
        toastError(errorMsg);
      }
    },
    validationRulesConfig
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 p-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Card className="border-0 shadow-2xl">
          <CardHeader className="space-y-1 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-t-lg">
            <CardTitle className="text-2xl">Criar Conta</CardTitle>
            <CardDescription className="text-emerald-100">
              Registre-se para começar a usar o Leidy Cleaner
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6">
            {apiError && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-sm text-red-700">{apiError}</p>
              </div>
            )}

            {/* Seleção de tipo de usuário */}
            <div className="mb-6 pb-6 border-b">
              <Label className="text-base font-semibold mb-3 block">Você é:</Label>
              <RadioGroup value={userType} onValueChange={setUserType} className="flex gap-6">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="client" id="client" />
                  <Label htmlFor="client" className="cursor-pointer font-normal flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Cliente
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="cleaner" id="cleaner" />
                  <Label htmlFor="cleaner" className="cursor-pointer font-normal flex items-center gap-2">
                    <User className="w-4 h-4" />
                    Faxineira
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Nome */}
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Nome Completo
                </Label>
                <Input
                  id="name"
                  placeholder="João Silva"
                  {...getFieldProps('name')}
                  className={touched.name && errors.name ? 'border-red-500' : ''}
                />
                {touched.name && errors.name && (
                  <p className="text-sm text-red-500">{errors.name}</p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="seu.email@exemplo.com"
                  {...getFieldProps('email')}
                  className={touched.email && errors.email ? 'border-red-500' : ''}
                />
                {touched.email && errors.email && (
                  <p className="text-sm text-red-500">{errors.email}</p>
                )}
              </div>

              {/* Telefone */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Telefone
                </Label>
                <Input
                  id="phone"
                  placeholder="(11) 98033-0422"
                  {...getFieldProps('phone')}
                  className={touched.phone && errors.phone ? 'border-red-500' : ''}
                />
                {touched.phone && errors.phone && (
                  <p className="text-sm text-red-500">{errors.phone}</p>
                )}
              </div>

              {/* Senha */}
              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Senha
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...getFieldProps('password')}
                  className={touched.password && errors.password ? 'border-red-500' : ''}
                />
                {touched.password && errors.password && (
                  <p className="text-sm text-red-500">{errors.password}</p>
                )}
                <p className="text-xs text-gray-500">
                  Mínimo 6 caracteres, 1 maiúscula e 1 número
                </p>
              </div>

              {/* Confirmar Senha */}
              <div className="space-y-2">
                <Label htmlFor="passwordConfirm" className="text-sm font-medium flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Confirmar Senha
                </Label>
                <Input
                  id="passwordConfirm"
                  type="password"
                  placeholder="••••••••"
                  {...getFieldProps('passwordConfirm')}
                  className={touched.passwordConfirm && errors.passwordConfirm ? 'border-red-500' : ''}
                />
                {touched.passwordConfirm && errors.passwordConfirm && (
                  <p className="text-sm text-red-500">{errors.passwordConfirm}</p>
                )}
              </div>

              {/* Campos específicos para Faxineira */}
              {userType === 'cleaner' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="bio" className="text-sm font-medium">
                      Sobre você (experiência)
                    </Label>
                    <Textarea
                      id="bio"
                      placeholder="Conte sobre sua experiência com limpeza..."
                      {...getFieldProps('bio')}
                      className="min-h-[100px]"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pixKey" className="text-sm font-medium">
                      Chave PIX (para recebimentos)
                    </Label>
                    <Input
                      id="pixKey"
                      placeholder="CPF, email, telefone ou chave aleatória"
                      {...getFieldProps('pixKey')}
                      className={touched.pixKey && errors.pixKey ? 'border-red-500' : ''}
                    />
                    {touched.pixKey && errors.pixKey && (
                      <p className="text-sm text-red-500">{errors.pixKey}</p>
                    )}
                  </div>
                </>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold py-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Criando conta...
                  </>
                ) : (
                  'Criar Conta'
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm text-gray-600">
                Já tem conta?{' '}
                <button
                  onClick={() => navigate('/cadastro')}
                  className="text-emerald-600 hover:text-emerald-700 font-semibold"
                >
                  Faça login aqui
                </button>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}