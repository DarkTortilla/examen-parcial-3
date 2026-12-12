import { Model, DataTypes } from "sequelize"
import sequelizeConnection from "../conf/sequelize.connection.ts"

const sequelize = sequelizeConnection.getSequelize()

export interface IBrand extends Model {
    id: number
    name: string
    description: string
}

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
                this.setDataValue("name", typeof value === "string" ? value.trim() : (value as string))
            },
            validate: { len: [1, 255] },
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: false,
            set(value: unknown) {
                this.setDataValue("description", typeof value === "string" ? value.trim() : (value as string))
            },
            validate: { len: [1, 65535] },
        },
    },
    { timestamps: true },
)

export default Brand
