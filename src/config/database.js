/**
 * Configuração centralizada da conexão com o banco de dados relacional.
 * Utiliza Sequelize como ORM e as credenciais definidas nas variáveis de ambiente.
 */

const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: false // Ativar para depuração de SQL: console.log das queries geradas
});

/**
 * Função auxiliar para validar a conexão com o banco
 * ao iniciar a aplicação.
 */
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('Conexão com o banco de dados estabelecida com sucesso.');
  } catch (error) {
    console.error('Falha ao conectar ao banco de dados:', error.message);
  }
}

testConnection();

module.exports = sequelize;
