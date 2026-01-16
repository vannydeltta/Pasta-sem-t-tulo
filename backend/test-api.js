const axios = require('axios');

async function testAPI() {
  try {
    console.log('🧪 Testando API do Leidy Cleaner...\n');

    // Teste 1: Registro de usuário
    console.log('1. Testando registro de usuário...');
    const registerResponse = await axios.post('http://localhost:3001/api/auth/register', {
      name: 'João Silva',
      email: 'joao@example.com',
      password: 'senha123',
      user_type: 'client',
      phone: '11999999999'
    });
    console.log('✅ Registro realizado:', registerResponse.data.user.name);

    // Teste 2: Login
    console.log('\n2. Testando login...');
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: 'joao@example.com',
      password: 'senha123'
    });
    console.log('✅ Login realizado:', loginResponse.data.user.name);
    const token = loginResponse.data.token;

    // Teste 3: Obter dados do usuário
    console.log('\n3. Testando obtenção de dados do usuário...');
    const meResponse = await axios.get('http://localhost:3001/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Dados do usuário:', meResponse.data.user.name);

    // Teste 4: Criar limpeza
    console.log('\n4. Testando criação de limpeza...');
    const cleaningResponse = await axios.post('http://localhost:3001/api/cleanings', {
      service_type: 'Limpeza residencial',
      scheduled_date: '2024-01-25',
      scheduled_time: '14:00',
      address: 'Rua das Flores, 123, São Paulo',
      description: 'Limpeza completa da casa',
      estimated_hours: 3,
      price: 120.00
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Limpeza criada:', cleaningResponse.data.cleaning.service_type);

    console.log('\n🎉 Todos os testes passaram! API funcionando corretamente.');

  } catch (error) {
    console.error('❌ Erro no teste:', error.response?.data || error.message);
  }
}

testAPI();