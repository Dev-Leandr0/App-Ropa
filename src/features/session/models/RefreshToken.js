import { DataTypes } from "sequelize";
import { sequelize } from "../../../shared/database/connection.js";
import User from "../../auth/models/User.js";

const RefreshToken = sequelize.define("RefreshToken", {
  tokenHash: {
    type: DataTypes.STRING(64), // SHA-256 fijo
    allowNull: false,
    unique: true,
  },

  userId: {
    type: DataTypes.UUID,
    allowNull: false,
  },

  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false,
  },

  ipAddress: {
    type: DataTypes.STRING,
    allowNull: true,
  },

  userAgent: {
    type: DataTypes.TEXT,
    allowNull: true,
  },

  lastUsedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },

  revoked: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  indexes: [
    { fields: ["tokenHash"] },
    { fields: ["userId", "revoked", "expiresAt"] },
    { fields: ["userId"] },
  ],
});

// Relaciones
RefreshToken.belongsTo(User, { foreignKey: "userId", onDelete: "CASCADE" });
User.hasMany(RefreshToken, { foreignKey: "userId" });

export default RefreshToken;
