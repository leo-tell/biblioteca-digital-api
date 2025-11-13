// src/models/Reserva.js
/**
 * Modelo de Reserva de Livro.
 * Controla a fila de reservas para livros indisponíveis,
 * vinculando usuários a obras específicas.
 */

const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Reserva = sequelize.define(
    'Reserva',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      dataReserva: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'data_reserva',
        defaultValue: DataTypes.NOW
      },
      status: {
        type: DataTypes.ENUM('ATIVA', 'CANCELADA', 'ATENDIDA'),
        allowNull: false,
        defaultValue: 'ATIVA'
      }
    },
    {
      tableName: 'reservas',
      timestamps: true,
      underscored: true
    }
  );

  return Reserva;
};
