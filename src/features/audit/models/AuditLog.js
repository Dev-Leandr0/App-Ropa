import { DataTypes } from "sequelize";
import { sequelize } from "../../../shared/database/connection.js";
import User from "../../auth/models/User.js";

const AuditLog = sequelize.define(
  "AuditLog",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    action: {
      type: DataTypes.STRING(64),
      allowNull: false,
    },
    resource: {
      type: DataTypes.STRING(32),
      allowNull: false,
    },
    resourceId: {
      type: DataTypes.STRING(64),
      allowNull: true,
    },
    requestId: {
      type: DataTypes.STRING(64),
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
    metadata: {
      type: DataTypes.JSONB,
      allowNull: true,
    },
  },
  {
    tableName: "audit_logs",
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ["user_id"] },
      { fields: ["action"] },
      { fields: ["created_at"] },
      { fields: ["request_id"] },
    ],
  }
);

AuditLog.belongsTo(User, { foreignKey: "userId" });
User.hasMany(AuditLog, { foreignKey: "userId" });

export default AuditLog;
