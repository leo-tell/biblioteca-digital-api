// src/models/Autor.js
/**
 * Modelo de Autor.
 * Relaciona-se com livros cadastrados na biblioteca digital.
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Autor = sequelize.define(
    'Autor',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      nome: {
        type: DataTypes.STRING(150),
        allowNull: false
      },
      bio: {
        type: DataTypes.TEXT,
        allowNull: true
      },
      dataNascimento: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        field: 'data_nascimento'
      }
    },
    {
      tableName: 'autores',
      timestamps: true,
      underscored: true
    }
  );

  return Autor;
};
