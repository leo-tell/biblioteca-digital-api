/**
 * Ponto de entrada da aplicação.
 * Responsável por iniciar o servidor HTTP e garantir
 * a sincronização do modelo de dados com o banco.
 */

require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

/**
 * Função de inicialização da aplicação.
 * Encapsula a sincronização do Sequelize e o start do servidor.
 */
async function start() {
  try {
    await sequelize.sync();
    console.log('Modelos sincronizados com o banco de dados.');

    app.listen(PORT, () => {
      console.log(`Servidor iniciado na porta ${PORT}.`);
    });
  } catch (error) {
    console.error('Erro ao iniciar a aplicação:', error.message);
    process.exit(1);
  }
}

start();
