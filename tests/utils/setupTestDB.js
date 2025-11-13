/**
 * Utilitário de preparação e finalização do banco para os testes.
 * Utiliza a mesma instância Sequelize da aplicação e força o
 * sincronismo dos modelos em memória de teste.
 */

const { sequelize } = require('../../src/models');

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  // Limpa o estado do banco entre os testes
  await sequelize.truncate({ cascade: true });
});

afterAll(async () => {
  await sequelize.close();
});
