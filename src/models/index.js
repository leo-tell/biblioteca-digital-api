// src/models/index.js
/**
 * Ponto central de definição e associação dos modelos da aplicação.
 * Responsável por carregar todos os modelos, configurar relacionamentos
 * e disponibilizá-los para uso nas demais camadas.
 */

const sequelize = require('../config/database');
const defineUsuario = require('./Usuario');
const defineAutor = require('./Autor');
const defineLivro = require('./Livro');
const defineEmprestimo = require('./Emprestimo');
const defineReserva = require('./Reserva');

// Inicialização dos modelos
const Usuario = defineUsuario(sequelize);
const Autor = defineAutor(sequelize);
const Livro = defineLivro(sequelize);
const Emprestimo = defineEmprestimo(sequelize);
const Reserva = defineReserva(sequelize);

/**
 * Definição dos relacionamentos entre entidades.
 * Mantém a integridade e expressividade do modelo de domínio.
 */

// Autor 1:N Livros
Autor.hasMany(Livro, {
  foreignKey: {
    name: 'autorId',
    allowNull: false
  },
  as: 'livros'
});
Livro.belongsTo(Autor, {
  foreignKey: {
    name: 'autorId',
    allowNull: false
  },
  as: 'autor'
});

// Usuário 1:N Empréstimos
Usuario.hasMany(Emprestimo, {
  foreignKey: {
    name: 'usuarioId',
    allowNull: false
  },
  as: 'emprestimos'
});
Emprestimo.belongsTo(Usuario, {
  foreignKey: {
    name: 'usuarioId',
    allowNull: false
  },
  as: 'usuario'
});

// Livro 1:N Empréstimos
Livro.hasMany(Emprestimo, {
  foreignKey: {
    name: 'livroId',
    allowNull: false
  },
  as: 'emprestimos'
});
Emprestimo.belongsTo(Livro, {
  foreignKey: {
    name: 'livroId',
    allowNull: false
  },
  as: 'livro'
});

// Usuário 1:N Reservas
Usuario.hasMany(Reserva, {
  foreignKey: {
    name: 'usuarioId',
    allowNull: false
  },
  as: 'reservas'
});
Reserva.belongsTo(Usuario, {
  foreignKey: {
    name: 'usuarioId',
    allowNull: false
  },
  as: 'usuario'
});

// Livro 1:N Reservas
Livro.hasMany(Reserva, {
  foreignKey: {
    name: 'livroId',
    allowNull: false
  },
  as: 'reservas'
});
Reserva.belongsTo(Livro, {
  foreignKey: {
    name: 'livroId',
    allowNull: false
  },
  as: 'livro'
});

module.exports = {
  sequelize,
  Usuario,
  Autor,
  Livro,
  Emprestimo,
  Reserva
};
