// Validação de email
export const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// Validação de senha (mínimo 6 caracteres, 1 maiúscula, 1 número)
export const isValidPassword = (password) => {
  return password.length >= 6 && /[A-Z]/.test(password) && /\d/.test(password);
};

// Validação de telefone (brasileiro)
export const isValidPhone = (phone) => {
  const regex = /^\(?[0-9]{2}\)? ?9[0-9]{4}-?[0-9]{4}$/;
  return regex.test(phone.replace(/\D/g, ''));
};

// Validação de CPF (básica)
export const isValidCPF = (cpf) => {
  const cleaned = cpf.replace(/\D/g, '');
  return cleaned.length === 11 && /^\d+$/.test(cleaned);
};

// Validação de PIX (CPF, email, telefone ou chave aleatória)
export const isValidPixKey = (pixKey) => {
  if (!pixKey) return false;
  
  // Validar CPF
  if (isValidCPF(pixKey)) return true;
  
  // Validar email
  if (isValidEmail(pixKey)) return true;
  
  // Validar telefone
  if (isValidPhone(pixKey)) return true;
  
  // Validar chave aleatória (UUID-like)
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return uuidRegex.test(pixKey);
};

// Validação de data
export const isValidDate = (date) => {
  return !isNaN(Date.parse(date));
};

// Validação de cartão de crédito (Luhn algorithm)
export const isValidCreditCard = (cardNumber) => {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;

  let sum = 0;
  let isEven = false;

  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits[i], 10);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
};

// Validação de CVV
export const isValidCVV = (cvv) => {
  return /^\d{3,4}$/.test(cvv);
};

// Validação de data de expiração
export const isValidExpiryDate = (month, year) => {
  if (!/^\d{2}$/.test(month) || !/^\d{4}$/.test(year)) return false;

  const now = new Date();
  const expiryDate = new Date(year, month - 1);

  return expiryDate > now;
};

// Validação de endereço
export const isValidAddress = (address) => {
  return address && address.trim().length >= 5;
};

// Validação de arquivo de imagem
export const isValidImageFile = (file) => {
  if (!file) return false;

  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  const maxSize = 5 * 1024 * 1024; // 5MB

  return validTypes.includes(file.type) && file.size <= maxSize;
};

// Validação completa de formulário
export const validateForm = (formData, rules) => {
  const errors = {};

  Object.entries(rules).forEach(([field, validators]) => {
    const value = formData[field];

    for (const validator of validators) {
      const error = validator(value, formData);
      if (error) {
        errors[field] = error;
        break;
      }
    }
  });

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Regras de validação reutilizáveis
export const validationRules = {
  required: (fieldName = 'Campo') => (value) => {
    return !value || value.trim() === '' ? `${fieldName} é obrigatório` : null;
  },

  email: () => (value) => {
    return !isValidEmail(value) ? 'Email inválido' : null;
  },

  password: () => (value) => {
    if (!value) return 'Senha é obrigatória';
    if (value.length < 6) return 'Senha deve ter no mínimo 6 caracteres';
    if (!/[A-Z]/.test(value)) return 'Senha deve conter uma letra maiúscula';
    if (!/\d/.test(value)) return 'Senha deve conter um número';
    return null;
  },

  passwordConfirm: (passwordField) => (value, formData) => {
    return value !== formData[passwordField] ? 'Senhas não conferem' : null;
  },

  phone: () => (value) => {
    return !isValidPhone(value) ? 'Telefone inválido (use formato (XX) 9XXXX-XXXX)' : null;
  },

  cpf: () => (value) => {
    return !isValidCPF(value) ? 'CPF inválido' : null;
  },

  pixKey: () => (value) => {
    return !isValidPixKey(value) ? 'Chave PIX inválida (CPF, email, telefone ou chave aleatória)' : null;
  },

  address: () => (value) => {
    return !isValidAddress(value) ? 'Endereço deve ter no mínimo 5 caracteres' : null;
  },

  creditCard: () => (value) => {
    return !isValidCreditCard(value) ? 'Número de cartão inválido' : null;
  },

  cvv: () => (value) => {
    return !isValidCVV(value) ? 'CVV inválido (3 ou 4 dígitos)' : null;
  },

  expiryDate: () => (month, year) => {
    return !isValidExpiryDate(month, year) ? 'Data de expiração inválida ou expirada' : null;
  },

  minLength: (length) => (value) => {
    return value && value.length < length
      ? `Mínimo de ${length} caracteres`
      : null;
  },

  maxLength: (length) => (value) => {
    return value && value.length > length
      ? `Máximo de ${length} caracteres`
      : null;
  },

  match: (pattern, errorMsg) => (value) => {
    return !pattern.test(value) ? errorMsg : null;
  }
};