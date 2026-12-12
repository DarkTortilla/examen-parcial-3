import { Model, DataTypes } from "sequelize";
import sequelizeConnection from "../conf/sequelize.connection.ts";

const sequelize = sequelizeConnection.getSequelize();

export interface IBrand extends Model {
    id: number,
    name: string,
    description: string,
}

// Quita los espacios de los extremos antes de validar y guardar.
const trimmed = (value: unknown) => (typeof value === "string" ? value.trim() : value);

const Brand = sequelize.define<IBrand>(
    "Brand",
    {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true,
        },
        name: {
            type: DataTypes.STRING(255),
            allowNull: false,
            set(value: unknown) {
                this.setDataValue("name", trimmed(value) as string);
            },
            validate: {
                len: { args: [1, 255], msg: "name must have between 1 and 255 characters" },
            },
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: false,
            set(value: unknown) {
                this.setDataValue("description", trimmed(value) as string);
            },
            validate: {
                notEmpty: { msg: "description is required" },
            },
        },
    },
    { timestamps: true },
);

export default Brand;