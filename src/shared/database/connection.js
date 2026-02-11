import { Sequelize } from 'sequelize';
import { config } from "../config/env.js";

const { POSTGRESQL_DB, POSTGRESQL_USER, POSTGRESQL_PASS } = config;

export const sequelize = new Sequelize(
  POSTGRESQL_DB,
  POSTGRESQL_USER,
  POSTGRESQL_PASS,
  {
    host: 'localhost',
    dialect: 'postgres',
    logging: false
  }
);
