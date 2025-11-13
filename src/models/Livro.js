// src/models/Livro.js
/**
 * Modelo de Livro.
 * Representa as obras disponíveis na biblioteca digital,
 * incluindo metadados básicos e seu autor principal.
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Livro = sequelize.define(
    'Livro',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      titulo: {
        type: DataTypes.STRING(200),
        allowNull: false
      },
      descricao: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      anoPublicacao: {
        type: DataTypes.INTEGER,
        allowNull: true,
        field: 'ano_publicacao'
      },
      isbn: {
        type: DataTypes.STRING(20),
        allowNull: true,
        unique: true
      },
      status: {
        type: DataTypes.ENUM('DISPONIVEL', 'EMPRESTADO', 'RESERVADO'),
        allowNull: false,
        defaultValue: 'DISPONIVEL'
      }
    },
    {
      tableName: 'livros',
      timestamps: true,
      underscored: true
    }
  );

  return Livro;
};
