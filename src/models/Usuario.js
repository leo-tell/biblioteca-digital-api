// src/models/Usuario.js
/**
 * Modelo de Usuário do sistema de Biblioteca Digital.
 * Representa os usuários autenticados que interagem com o sistema
 * (por exemplo, leitores e administradores).
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Usuario = sequelize.define(
    'Usuario',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      nome: {
        type: DataTypes.STRING(120),
        allowNull: false
      },
      email: {
        type: DataTypes.STRING(120),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true
        }
      },
      senhaHash: {
        type: DataTypes.STRING,
        allowNull: false
      },
      role: {
        type: DataTypes.ENUM('ADMIN', 'USER'),
        allowNull: false,
        defaultValue: 'USER'
      }
    },
    {
      tableName: 'usuarios',
      timestamps: true,
      underscored: true
    }
  );

  return Usuario;
};
