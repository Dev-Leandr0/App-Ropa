import { DataTypes } from "sequelize";
import { sequelize } from "../../../shared/database/connection.js";
import bcrypt from "bcrypt";

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    dni: {
      type: DataTypes.STRING(8),
      allowNull: false,
      unique: true,
      validate: {
        isNumeric: { msg: "El DNI debe contener solo números" },
        len: { args: [7, 8], msg: "El DNI debe tener entre 7 y 8 dígitos" },
      },
    },
    firstName: { type: DataTypes.STRING(50), allowNull: false },
    lastName: { type: DataTypes.STRING(50), allowNull: false },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING(20), allowNull: true },
    role: {
      type: DataTypes.ENUM("ADMIN", "CUSTOMER", "SELLER"),
      defaultValue: "CUSTOMER",
    },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  },
  {
    tableName: "users",
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ["email"] },
      { fields: ["dni"] },
      { fields: ["role"] },
      { fields: ["is_active"] },
    ],
    hooks: {
      beforeSave: async (user) => {
        if (user.changed("password")) {
          user.password = await bcrypt.hash(user.password, 10);
        }
      },
    },
  }
);

// -----------------------------
// Método toJSON profesional
// -----------------------------
User.prototype.toJSON = function () {
  const values = { ...this.get() };
  delete values.password;
  return values;
};

export default User;
