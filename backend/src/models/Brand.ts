import { Model, DataTypes } from "sequelize";
import sequelizeConnection from "../conf/sequelize.connection.ts";

const sequelize = sequelizeConnection.getSequelize();

export interface IBrand extends Model {
    id: number,
    name: string,
    description: string,
    createdAt: Date,
    updatedAt: Date
}
const trimText = (value: unknown) => typeof value === "string" ? value.trim() : value;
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
                this.setDataValue("name", trimText(value) as string);
            },
            validate: {
                notNull: { msg: "name is required" },
                len: { args: [1, 255], msg: "name must have between 1 and 255 characters" },
            },
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: false,
            set(value: unknown) {
                this.setDataValue("description", trimText(value) as string);
            },
            validate: {
                notNull: { msg: "description is required" },
                len: { args: [1, 65535], msg: "description must have at least 1 character" },
            },
        },
    },
    { timestamps: true },
);

export default Brand;