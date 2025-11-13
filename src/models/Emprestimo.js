// src/models/Emprestimo.js
/**
 * Modelo de Empréstimo de Livro.
 * Registra a movimentação de exemplares emprestados aos usuários,
 * incluindo datas de retirada e devolução.
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Emprestimo = sequelize.define(
    'Emprestimo',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      dataEmprestimo: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'data_emprestimo',
        defaultValue: DataTypes.NOW
      },
      dataPrevistaDevolucao: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'data_prevista_devolucao'
      },
      dataDevolucaoReal: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'data_devolucao_real'
      },
      status: {
        type: DataTypes.ENUM('ATIVO', 'DEVOLVIDO', 'ATRASADO'),
        allowNull: false,
        defaultValue: 'ATIVO'
      }
    },
    {
      tableName: 'emprestimos',
      timestamps: true,
      underscored: true
    }
  );

  return Emprestimo;
};
