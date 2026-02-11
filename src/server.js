import app from "./app.js";
import { sequelize } from "./shared/database/connection.js";
import { config } from "./shared/config/env.js";
import "./features/audit/models/AuditLog.js";

const PORT = config.PORT;

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log("🟢 Conectado a PostgreSQL");

    await sequelize.sync({ alter: true });
    console.log("🟢 Tablas sincronizadas correctamente");

    app.listen(PORT, () => {
      console.log(`🟢 Servidor corriendo en el puerto ${PORT}`);
    });
  } catch (error) {
    console.error("🔴 Error de conexión a la base de datos:", error);
    process.exit(1);
  }
}

startServer();
