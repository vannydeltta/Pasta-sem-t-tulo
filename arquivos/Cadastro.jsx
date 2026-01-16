import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../componetes/interfacedousuario/AuthContext';
import { useToast } from '../componetes/interfacedousuario/ToastContext';
import { useApiOperation } from '../componetes/comum/useAsyncOperation';
import { createPageUrl } from '@/utils';
import { base44 } from '@/api/base44Client';
import { Button } from "@/componetes/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/componetes/ui/card";
import { Input } from "@/componetes/ui/input";
import { Label } from "@/componetes/ui/label";
import { Textarea } from "@/componetes/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/componetes/ui/radio-group";
import {
  User,
  Sparkles,
  Phone,
  MapPin,
  FileText,
  ArrowRight,
  CheckCircle2,
  Briefcase,
  Home as HomeIcon
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function Cadastro() {
  const navigate = useNavigate();
  const { user, login, register } = useAuth();
  const { success, error: toastError } = useToast();
  const [userType, setUserType] = useState('client');
  const [existingProfile, setExistingProfile] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    address: '',
    bio: '',
    pix_key: ''
  });

  // Hook para operações de login
  const loginOperation = useApiOperation(async (credentials) => {
    return await login(credentials.email, credentials.password);
  }, {
    onSuccess: (result) => {
      success('Login realizado com sucesso!');
      navigate(createPageUrl(userType === 'client' ? 'ClientDashboard' : 'CleanerDashboard'));
    },
    onError: (err) => {
      toastError(err.message || 'Erro ao fazer login');
    }
  });

  // Hook para operações de registro
  const registerOperation = useApiOperation(async (userData) => {
    return await register({
      ...userData,
      user_type: userType
    });
  }, {
    onSuccess: (result) => {
      success('Conta criada com sucesso!');
      navigate(createPageUrl(userType === 'client' ? 'ClientDashboard' : 'CleanerDashboard'));
    },
    onError: (err) => {
      toastError(err.message || 'Erro ao criar conta');
    }
  });

  useEffect(() => {
    if (user) {
      // Se já está logado, redirecionar para dashboard apropriado
      navigate(createPageUrl(user.user_type === 'client' ? 'ClientDashboard' : 'CleanerDashboard'));
    }
  }, [user, navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    await loginOperation.execute({
      email: formData.email,
      password: formData.password
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    await registerOperation.execute({
      name: formData.name,
      email: formData.email,
      password: formData.password,
      phone: formData.phone
    });
  };
  if (existingProfile) {
    return (
      <div className="max-w-lg mx-auto">
        <Card className="border-0 shadow-2xl">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
              Você já está cadastrado!
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Seu perfil de {existingProfile.type === 'cleaner' ? 'faxineira' : 'cliente'} já existe.
            </p>
            <Button 
              onClick={() => navigate(createPageUrl(existingProfile.type === 'cleaner' ? 'CleanerDashboard' : 'ClientDashboard'))}
              className="bg-gradient-to-r from-emerald-500 to-teal-600"
            >
              Ir para o Dashboard
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-3xl font-bold text-slate-900 dark:text-white mb-4"
        >
          Crie sua Conta
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-slate-600 dark:text-slate-400"
        >
          {user ? 'Complete seu cadastro para começar' : 'Faça login para continuar'}
        </motion.p>
      </div>

      {!user ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-0 shadow-2xl">
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/50 flex items-center justify-center mx-auto mb-6">
                <User className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-4">
                Faça login para continuar
              </h2>
              <p className="text-slate-600 dark:text-slate-400 mb-6">
                É rápido, fácil e seguro
              </p>
              <Button 
                onClick={() => base44.auth.redirectToLogin(window.location.href)}
                className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
              >
                Entrar / Criar Conta
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-0 shadow-2xl overflow-hidden">
            <CardHeader className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Complete seu Perfil
              </CardTitle>
              <CardDescription className="text-emerald-100">
                Logado como {user.email}
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* User type selection */}
                <div className="space-y-3">
                  <Label className="text-base font-medium">Eu sou:</Label>
                  <RadioGroup
                    value={userType}
                    onValueChange={setUserType}
                    className="grid grid-cols-2 gap-4"
                  >
                    <div>
                      <RadioGroupItem value="client" id="client" className="peer sr-only" />
                      <Label
                        htmlFor="client"
                        className="flex flex-col items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-all peer-data-[state=checked]:border-emerald-500 peer-data-[state=checked]:bg-emerald-50 dark:peer-data-[state=checked]:bg-emerald-950/50 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <HomeIcon className="w-8 h-8 text-emerald-600 mb-2" />
                        <span className="font-medium">Contratante</span>
                        <span className="text-xs text-slate-500">Quero contratar</span>
                      </Label>
                    </div>
                    <div>
                      <RadioGroupItem value="cleaner" id="cleaner" className="peer sr-only" />
                      <Label
                        htmlFor="cleaner"
                        className="flex flex-col items-center justify-center p-4 border-2 rounded-xl cursor-pointer transition-all peer-data-[state=checked]:border-emerald-500 peer-data-[state=checked]:bg-emerald-50 dark:peer-data-[state=checked]:bg-emerald-950/50 hover:bg-slate-50 dark:hover:bg-slate-800"
                      >
                        <Briefcase className="w-8 h-8 text-teal-600 mb-2" />
                        <span className="font-medium">Faxineira</span>
                        <span className="text-xs text-slate-500">Quero trabalhar</span>
                      </Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="full_name">Nome Completo *</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input
                        id="full_name"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        className="pl-10"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Telefone *</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input
                        id="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="pl-10"
                        placeholder="(00) 00000-0000"
                        required
                      />
                    </div>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="cpf">CPF</Label>
                    <div className="relative">
                      <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <Input
                        id="cpf"
                        value={formData.cpf}
                        onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                        className="pl-10"
                        placeholder="000.000.000-00"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="city">Cidade</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Endereço</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="pl-10"
                    />
                  </div>
                </div>

                {userType === 'cleaner' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="bio">Sobre você</Label>
                      <Textarea
                        id="bio"
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        placeholder="Conte um pouco sobre sua experiência..."
                        className="min-h-[100px]"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pix_key">Chave PIX (para recebimentos)</Label>
                      <Input
                        id="pix_key"
                        value={formData.pix_key}
                        onChange={(e) => setFormData({ ...formData, pix_key: e.target.value })}
                        placeholder="CPF, email, telefone ou chave aleatória"
                      />
                    </div>
                  </>
                )}

                <Button 
                  type="submit" 
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700"
                  disabled={loading}
                >
                  {loading ? 'Salvando...' : 'Criar Conta'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
} esse